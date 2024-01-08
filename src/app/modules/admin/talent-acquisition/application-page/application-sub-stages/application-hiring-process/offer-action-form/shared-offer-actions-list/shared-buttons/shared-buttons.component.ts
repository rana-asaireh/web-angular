import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { viewFile } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { InterviewGETModel } from '@shared/models/interview.model';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { Applicant, ApplicantDocument, JobSeeker } from '@shared/models/applicant';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-shared-buttons',
	templateUrl: './shared-buttons.component.html',
	styleUrls: ['./shared-buttons.component.scss'],
})
export class SharedButtonsComponent implements OnInit {
	@Input() jobSeeker!: JobSeeker;
	@Input() jobPost!: JobPost | JobPostGETModel;
	@Input() jobApplication!: Applicant;
	@Input() isSharedProfile = false;
	@Input() canViewEvaluationForms = false;

	canViewApplicationDocuments = false;
	hasTeamFeedsPermission = false;

	constructor(
		private router: Router,
		public talentAcquisitionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private interviewService: InterviewService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initRoles();
	}

	initRoles(): void {
		this.canViewEvaluationForms =
			this.canViewEvaluationForms &&
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_OFFER_VIEW_EVALUATION_FORMS);
		this.canViewApplicationDocuments = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_UPLOADED_DOCUMENTS,
		);
		this.hasTeamFeedsPermission = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_TEAM_FEEDS);
	}

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}

	viewJobDetails(jobId: string): void {
		this.router.navigateByUrl(`/jobs/details/${jobId}`);
	}

	downloadCv(fileName: string): void {
		if (fileName) {
			const fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName));
			viewFile(fileUrl, fileName, this.route, this.router);
		} else {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
		}
	}

	viewEvaluationForms(jobApplication: string): void {
		combineLatest([
			this.talentAcquisitionService.getInterviewsDataBase({ sort: 'created_at', limit: 100 }, jobApplication),
			this.talentAcquisitionService.getApplicationById(jobApplication, { with_navigators: false }),
		]).subscribe(([interviewsData, application]) => {
			const interviews = this.processFilterService.parseResponse({ data: interviewsData, page: 1 }).responseData
				.docs as InterviewGETModel[];
			this.interviewService.openEvaluationFormsModal(application, interviews);
		});
	}

	viewUploadedDocuments(jobApplication: string): void {
		this.talentAcquisitionService
			.getApplicationDocuments(jobApplication)
			.subscribe((documents: ApplicantDocument[]) => {
				this.talentAcquisitionService.openApplicantDocumentsService(documents);
			});
	}
}
