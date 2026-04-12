import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { InterviewGETModel } from '@shared/models/interview.model';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { Applicant, JobSeeker, sharedApplicant } from '@shared/models/applicant';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { SHARED_OFFERS_ACTIONS } from '@shared/constants/jobs';
import { PermissionsService } from 'src/app/modules/admin/talent-acquisition/services/permissions.service';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-jobs-shared-offers-actions-modal-v2',
	templateUrl: './jobs-shared-offers-actions-modal-v2.component.html',
	styleUrls: ['./jobs-shared-offers-actions-modal-v2.component.scss'],
})
export class JobsSharedOffersActionsModalV2Component implements OnInit {
	@Input() jobSeeker!: JobSeeker;
	@Input() jobPost!: JobPost | JobPostGETModel;
	@Input() jobApplication!: sharedApplicant | Applicant;
	@Input() isSharedProfile = false;
	@Input() isCanAcceptRejectOffer = false;
	@Input() isSharedWithCandidate = false;
	@Input() canViewEvaluationForms = false;
	@Input() showOn = 'lg';
	@Input() isOnHoldApplication = false;
	@Output() openAcceptOfferModal: EventEmitter<any> = new EventEmitter();
	@Output() openRejectModal: EventEmitter<any> = new EventEmitter();
	actionList!: {
		key: string;
		label: string;
		icon: string;
		color?: string;
		isMainActionButton?: boolean;
		disabled?: boolean;
	}[];
	canViewApplicationDocuments = false;
	SharedOffersActions = {
		[SHARED_OFFERS_ACTIONS.VIEW_CV]: () => this.downloadCV(),
		[SHARED_OFFERS_ACTIONS.VIEW_PROFILE]: () => this.viewProfile(this.jobSeeker._id),
		[SHARED_OFFERS_ACTIONS.VIEW_JOB_DETAILS]: () => this.viewJobDetails(this.jobPost._id),
		[SHARED_OFFERS_ACTIONS.VIEW_EVALUATION_FORM]: () => this.viewEvaluationForms(this.jobApplication._id),
		[SHARED_OFFERS_ACTIONS.VIEW_UPLOADED_DOCUMENTS]: () => this.viewUploadedDocuments(),
		[SHARED_OFFERS_ACTIONS.ACCEPT]: () => this.openAcceptOfferModal.emit(),
		[SHARED_OFFERS_ACTIONS.REJECT]: () => this.openRejectModal.emit(),
		[SHARED_OFFERS_ACTIONS.TEAM_FEEDS]: () =>
			this.talentAcquisitionService.openTeamFeedsModal(this.jobApplication._id),
	};

	hasTeamFeedsPermission = false;
	hasViewProfilePermission = false;

	constructor(
		private router: Router,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private interviewService: InterviewService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private permissionsService: PermissionsService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.initRoles();
	}

	setUpActionsList(): void {
		this.actionList = [
			{
				key: SHARED_OFFERS_ACTIONS.VIEW_CV,
				label: 'man_power_plan.view_cv',
				icon: 'ri-file-text-fill',
				isMainActionButton: true,
			},
			...(this.hasViewProfilePermission
				? [
						{
							key: SHARED_OFFERS_ACTIONS.VIEW_PROFILE,
							label: 'talent_acquisition.view_profile',
							icon: 'ri-user-fill',
							isMainActionButton: true,
						},
				  ]
				: []),
			{
				key: SHARED_OFFERS_ACTIONS.VIEW_JOB_DETAILS,
				label: 'talent_acquisition.view_job_details',
				icon: 'ri-briefcase-4-fill',
				isMainActionButton: true,
			},

			...(this.canViewEvaluationForms
				? [
						{
							key: SHARED_OFFERS_ACTIONS.VIEW_EVALUATION_FORM,
							label: 'talent_acquisition.view_evaluation_forms',
							icon: 'ri-file-2-fill',
							isMainActionButton: true,
						},
				  ]
				: []),
			...(this.canViewApplicationDocuments && !this.isSharedProfile
				? [
						{
							key: SHARED_OFFERS_ACTIONS.VIEW_UPLOADED_DOCUMENTS,
							label: 'talent_acquisition.view_uploaded_documents',
							icon: 'ri-file-copy-2-fill',
							isMainActionButton: true,
						},
				  ]
				: []),
			...(this.isCanAcceptRejectOffer && !this.isSharedWithCandidate && !this.isSharedProfile
				? [
						{
							key: SHARED_OFFERS_ACTIONS.ACCEPT,
							label: 'talent_acquisition.accept',
							icon: 'ri-checkbox-circle-fill',
							color: 'text-success',
							isMainActionButton: false,
							disabled: this.isOnHoldApplication,
						},
						{
							key: SHARED_OFFERS_ACTIONS.REJECT,
							label: 'talent_acquisition.reject',
							icon: 'ri-close-circle-fill',
							color: 'text-danger',
							isMainActionButton: false,
							disabled: this.isOnHoldApplication,
						},
				  ]
				: []),
			...(this.hasTeamFeedsPermission
				? [
						{
							key: SHARED_OFFERS_ACTIONS.TEAM_FEEDS,
							label: 'talent_acquisition.team_feeds',
							// TODO:add icon
							icon: 'ri-team-fill',
							isMainActionButton: true,
						},
				  ]
				: []),
		];
	}

	initRoles(): void {
		this.canViewEvaluationForms =
			this.canViewEvaluationForms &&
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_OFFER_VIEW_EVALUATION_FORMS);
		this.canViewApplicationDocuments = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_UPLOADED_DOCUMENTS,
		);
		this.hasTeamFeedsPermission = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_TEAM_FEEDS);
		this.hasViewProfilePermission = this.permissionsService.canAccessCandidateProfile();
		this.setUpActionsList();
	}

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}

	viewJobDetails(jobId: string): void {
		this.router.navigateByUrl(`/jobs/details/${jobId}`);
	}

	downloadCV(): void {
		const fileName = this.jobSeeker.cvs.find(cv => cv.default)?.file;
		if (fileName) {
			this.filesService.openFile({ fileKey: fileName });
		} else {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
		}
	}

	viewEvaluationForms(jobApplication: string): void {
		combineLatest([
			this.talentAcquisitionService.getInterviews({ sort: 'created_at', limit: 100 }, jobApplication),
			this.talentAcquisitionService.getApplicationById(jobApplication, { with_navigators: false }),
		]).subscribe(([interviewsData, application]) => {
			const interviews = this.processFilterService.parseResponse({ data: interviewsData, page: 1 }).responseData
				.docs as InterviewGETModel[];
			this.interviewService.openEvaluationFormsModal(application, interviews);
		});
	}

	viewUploadedDocuments(): void {
		this.talentAcquisitionService.viewUploadedDocuments({ application: this.jobApplication as Applicant });
	}

	actionClicked({ action }: { action: { key: string } }): void {
		this.SharedOffersActions[action?.key]?.();
	}
}
