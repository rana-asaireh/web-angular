import { ToastService } from '@shared/services/toast/toast.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JOB_SEEKER_ACTIONS_KEYS, USER_TYPES } from '@shared/constants/users';

import { RESCHEDULE_INTERVIEW_STATUS, STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { UpdateJoiningDateComponent } from '@shared/components/update-joining-date/update-joining-date.component';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';
import { Router } from '@angular/router';
import { isNotNullable } from '@shared/utilities/object';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModel } from '@shared/models/interview.model';
@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit, OnChanges {
	@Input() jobItem!: Applicant;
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
	jobDetailsCard!: {
		canShow: boolean;
		title: string;
		value?: Date | string;
		action?: {
			label: string;
			icon: string;
			key: string;
		};
	}[];
	JOINING_DATE_KEY = 'joining_date';
	isWithdrawButtonLoading = false;
	JOB_SEEKER_ACTIONS_KEYS = JOB_SEEKER_ACTIONS_KEYS;
	acceptingInterview = false;
	rejectingInterview = false;
	canCandidateSuggestInterviewDateOnReject = false;
	jobPostTitle = '';
	RESCHEDULE_INTERVIEW_STATUS = RESCHEDULE_INTERVIEW_STATUS;
	hasChecklistItems = false;

	constructor(
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private jobSeekerJobService: JobSeekerJobsService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.language = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
		this.currentStage =
			this.jobItem.job_post?.stages_clone?.find((stage: Stage) => {
				return stage?._id === this.jobItem.current_stage.stage?._id;
			}) || null;
		this.lastOffer = this.jobItem.job_offers?.[
			this.jobItem.job_offers?.findIndex(offer => offer.approved_by_jobseeker.joining_date)
		];
		this.replaceJunkStageWithUnsuccessfulStageIfNeeded(this.jobItem);
		this.removeJunkStageFromArrowStepperForJobSeeker(this.jobItem.job_post?.stages_clone || []);
		this.getWebsiteSettings();
		if (this.jobItem?.job_offers) {
			this.activeOffer = this.jobItem.job_offers.find((offer: JobOffer) => {
				return offer.active_offer && offer.stage === this.currentStage?._id;
			});
		}

		this.getJobTitle();
	}

	getJobTitle() {
		this.jobPostTitle =
			this.jobItem?.job_post?.translations?.[this.language]?.title ||
			this.jobItem?.job_post?.basic_details?.title;
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes.jobItem) {
			// To prevent withdraw button from being clickable while new data is being fetched
			this.isWithdrawButtonLoading = false;
		}
	}

	removeJunkStageFromArrowStepperForJobSeeker(stages: Stage[]): void {
		if (
			stages[stages.length - 1]?.order === STAGE_ORDER.JUNK &&
			this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER
		) {
			stages.pop();
		}
	}

	replaceJunkStageWithUnsuccessfulStageIfNeeded(jobItem: Applicant): void {
		if (this.currentStage?.order === STAGE_ORDER.JUNK) {
			this.currentStage =
				jobItem.job_post.stages_clone.find(stage => {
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
		this.setUpJobDetailsCard();
	}

	getActiveStageIndex(): number {
		return this.jobItem.job_post?.stages_clone?.findIndex((stage: Stage) => {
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

	async withdrawJobApplication(): Promise<void> {
		const confirmationModal = this.modalService.open(ModalComponent);
		confirmationModal.componentInstance.body = this.translateService.instant(
			'job_seeker.withdraw_confirmation_message_v1',
		);
		if (await confirmationModal.result.catch(() => {})) {
			this.isWithdrawButtonLoading = true;
			this.jobSeekerJobService.withdrawJobApplication(this.jobItem._id).subscribe(
				() => {
					this.myJobsUpdated.emit();
					this.toastService.show(this.translateService.instant('job_seeker.withdraw_success_message'), {
						classname: 'bg-success text-light',
					});
				},
				() => {
					this.isWithdrawButtonLoading = false;
				},
			);
		}
	}

	viewUploadedDocuments(): void {
		this.talentAcquisitionService.viewUploadedDocuments({ applicationId: this.jobItem._id });
	}

	openUpdateJoiningDateModal(): void {
		const offerId = this.lastOffer?._id || '';
		const modalReference = this.modalService.open(UpdateJoiningDateComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.jobItem = this.jobItem;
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
				this.router.navigate(['/jobs/details/' + this.jobItem.job_post._id]);
				break;

			case JOB_SEEKER_ACTIONS_KEYS.VIEW_DOCUMENTS:
				this.viewUploadedDocuments();
				break;

			case JOB_SEEKER_ACTIONS_KEYS.WITHDRAW_APPLICATION:
				this.withdrawJobApplication();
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
				isAllowed: this.jobItem?.current_stage?.stage?.order === 1,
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

	setUpJobDetailsCard(): void {
		this.jobDetailsCard = [
			{
				title: 'job_seeker.posted_on_v1',
				value: this.jobItem?.job_post?.publishing_date,
				canShow: !!this.jobItem?.job_post?.hidden_fields?.date_published,
			},
			{
				title: 'job_seeker.closes_on_v1',
				value: this.jobItem?.job_post?.extra_details?.expiry_date,
				canShow: !!this.jobItem?.job_post?.hidden_fields?.expiry_date,
			},
			{
				title: 'job_seeker.applied_on_v1',
				value: this.jobItem?.created_at,
				canShow: true,
			},
			{
				title: 'job_seeker.joining_date_new',
				value: this.lastOffer?.approved_by_jobseeker?.joining_date,
				canShow: !!(
					this.lastOffer &&
					this.lastOffer?.approved_by_jobseeker?.joining_date &&
					this.currentStage?.actions?.length &&
					this.jobItem?.job_offers?.length &&
					this.candidateCanUpdateJoiningDate
				),
				action: {
					label: 'others.update',
					icon: 'ri-calendar-event-line',
					key: this.JOINING_DATE_KEY,
				},
			},
		];
	}

	onChecklistLoaded({ hasItems }: { hasItems: boolean }): void {
		this.hasChecklistItems = hasItems;
	}
}
