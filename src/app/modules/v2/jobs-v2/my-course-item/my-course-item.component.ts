import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { JobSeekerJobsService } from '@modules/job-seeker/jobs/job-seeker-jobs.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { UpdateJoiningDateComponent } from '@shared/components/update-joining-date/update-joining-date.component';
import { STAGE_ACTIONS, RESCHEDULE_INTERVIEW_STATUS, STAGE_ORDER } from '@shared/constants/stages';
import { JOB_SEEKER_ACTIONS_KEYS, USER_TYPES } from '@shared/constants/users';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-my-course-item',
	templateUrl: './my-course-item.component.html',
	styleUrls: ['./my-course-item.component.scss'],
})
export class MyCourseItemComponent implements OnInit {
	@Input() courseItem!: Applicant;
	@Input() showOn = 'lg';
	@Output() myJobsUpdated = new EventEmitter();
	public isCollapsed = true;
	stageActions = STAGE_ACTIONS;
	currentStage: Stage | null = null;
	canSeeStages = true;
	canSeeCurrentProcessStage = false;
	canSeeAllUploadedDocuments = true;
	canRescheduleInterview = false;
	websiteSettings!: WebsiteSettings;
	candidateCanUpdateJoiningDate = true;
	language = '';
	rejectedInterview = false;
	acceptedInterview = false;
	@ViewChild('viewDocumentsModal') viewDocumentsModal!: Element;
	@ViewChild('interviewStage') interviewStage!: Element;
	lastOffer!: JobOffer | undefined;
	activeOffer: JobOffer | undefined;
	userActions?: SheetModalActionsList;
	JOINING_DATE_KEY = 'joining_date';
	isWithdrawButtonLoading = false;
	JOB_SEEKER_ACTIONS_KEYS = JOB_SEEKER_ACTIONS_KEYS;
	acceptingInterview = false;
	rejectingInterview = false;
	canCandidateSuggestInterviewDateOnReject = false;
	RESCHEDULE_INTERVIEW_STATUS = RESCHEDULE_INTERVIEW_STATUS;
	hasChecklistItems = false;
	jobLanguages = '';
	comma = '';

	constructor(
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private jobSeekerJobService: JobSeekerJobsService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private talentAcquisitionService: TalentAcquisitionService,
		private getFieldTranslations: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.comma = this.translateService.instant('others.comma_v4');
		this.language = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
		this.currentStage =
			this.courseItem.job_post?.stages_clone?.find((stage: Stage) => {
				return stage?._id === this.courseItem.current_stage.stage?._id;
			}) || null;
		this.lastOffer = this.courseItem.job_offers?.[
			this.courseItem.job_offers?.findIndex(offer => offer.approved_by_jobseeker.joining_date)
		];
		this.replaceJunkStageWithUnsuccessfulStageIfNeeded(this.courseItem);
		this.removeJunkStageFromArrowStepperForJobSeeker(this.courseItem.job_post?.stages_clone || []);
		this.getWebsiteSettings();
		if (this.courseItem?.job_offers) {
			this.activeOffer = this.courseItem.job_offers.find((offer: JobOffer) => {
				return offer.active_offer && offer.stage === this.currentStage?._id;
			});
		}
		this.jobLanguages = this.getJobLanguages();
	}

	getJobLanguages(): string {
		return this.courseItem.job_post?.preferable?.languages
			.map(({ language }) => this.getFieldTranslations.transform(language, 'job_seeker'))
			.join(this.comma);
	}

	removeJunkStageFromArrowStepperForJobSeeker(stages: Stage[]): void {
		if (
			stages[stages.length - 1]?.order === STAGE_ORDER.JUNK &&
			this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER
		) {
			stages.pop();
		}
	}

	replaceJunkStageWithUnsuccessfulStageIfNeeded(courseItem: Applicant): void {
		if (this.currentStage?.order === STAGE_ORDER.JUNK) {
			this.currentStage =
				courseItem.job_post?.stages_clone.find(stage => {
					return stage.order === STAGE_ORDER.UNSUCCESSFUL && this.currentStage?.order === STAGE_ORDER.JUNK;
				}) || this.currentStage;
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const {
			job_seeker_can_see_stages,
			show_candidate_document,
			job_seeker_can_see_current_process_stage,
			job_seeker_can_update_joining_date,
			job_seeker_can_reschedule_interview,
			enable_candidate_suggested_interview_dates,
		} = this.websiteSettings || {};
		this.canSeeStages = job_seeker_can_see_stages;
		this.canSeeAllUploadedDocuments = show_candidate_document;
		this.canSeeCurrentProcessStage = job_seeker_can_see_current_process_stage;
		this.candidateCanUpdateJoiningDate = job_seeker_can_update_joining_date;
		this.canRescheduleInterview = job_seeker_can_reschedule_interview;
		this.canCandidateSuggestInterviewDateOnReject = enable_candidate_suggested_interview_dates;
		this.setUpActionList();
	}

	getActiveStageIndex(): number {
		return this.courseItem.job_post?.stages_clone?.findIndex((stage: Stage) => {
			return this.currentStage?._id === stage._id;
		});
	}

	isStage(actionName: string): boolean {
		if (this.currentStage?.actions) {
			return !!this.currentStage?.actions.find(actionItem => {
				return actionItem.name === actionName;
			});
		}
		return false;
	}

	viewUploadedDocuments(): void {
		this.talentAcquisitionService.viewUploadedDocuments({ applicationId: this.courseItem._id });
	}

	openUpdateJoiningDateModal(): void {
		const offerId = this.lastOffer?._id || '';
		const modalReference = this.modalService.open(UpdateJoiningDateComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.courseItem = this.courseItem;
		modalReference.componentInstance.activeOffer = this.lastOffer;
		modalReference.componentInstance.joiningDateChanged.subscribe((value: any) => {
			this.jobSeekerJobService
				.updateJobSeekerJoiningDate({
					joining_date: value.joiningDate,
					offerId,
				})
				.subscribe(
					(_: any) => {
						this.toastService.show('job_seeker.joining_date_updated_successfully', {
							classname: 'bg-success text-light',
						});
						this.myJobsUpdated.emit();
					},
					err => {
						this.toastService.show(err.error.error, {
							classname: 'bg-danger text-light',
						});
					},
				);
		});
	}
	rejectInterview(): void {
		this.rejectingInterview = true;
		this.rejectedInterview = true;
	}
	acceptInterview(): void {
		this.acceptingInterview = true;
		this.acceptedInterview = true;
	}

	actionClicked(event: { key: string }): void {
		switch (event.key) {
			case JOB_SEEKER_ACTIONS_KEYS.JOB_DETAILS:
				this.router.navigate(['/jobs/details/' + this.courseItem.job_post._id]);
				break;

			case JOB_SEEKER_ACTIONS_KEYS.VIEW_DOCUMENTS:
				this.viewUploadedDocuments();
				break;
			case this.JOINING_DATE_KEY:
				this.openUpdateJoiningDateModal();
				break;
			default:
				break;
		}
	}

	shouldShowInterviewSection({ interview }: { interview: InterviewGETModel }): boolean {
		return (
			interview &&
			interview?.details &&
			!interview?.details?.response &&
			interview?.status !== RESCHEDULE_INTERVIEW_STATUS.CANCELLED
		);
	}

	setUpActionList(): void {
		this.userActions = [
			{
				label: 'job_seeker.withdraw_button_title',
				icon: 'ri-close-circle-fill',
				key: JOB_SEEKER_ACTIONS_KEYS.WITHDRAW_APPLICATION,
				isAllowed: this.courseItem?.current_stage?.stage?.order === 1,
			},
			{
				label: 'job_seeker.view_job_details_button',
				icon: 'ri-briefcase-4-fill',
				key: JOB_SEEKER_ACTIONS_KEYS.JOB_DETAILS,
			},
			{
				label: 'job_seeker.view_documents',
				icon: 'ri-file-copy-2-fill',
				key: JOB_SEEKER_ACTIONS_KEYS.VIEW_DOCUMENTS,
				isAllowed: this.canSeeAllUploadedDocuments,
			},
		];
		this.userActions = this.userActions.filter(action => {
			return (isNotNullable(action.isAllowed) && action.isAllowed) || action.isAllowed === undefined;
		});
	}

	onChecklistLoaded({ hasItems }: { hasItems: boolean }): void {
		this.hasChecklistItems = hasItems;
	}
}
