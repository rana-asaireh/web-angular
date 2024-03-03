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
import { USER_TYPES } from '@shared/constants/users';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { UpdateJoiningDateComponent } from '@shared/components/update-joining-date/update-joining-date.component';
@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit, OnChanges {
	@Input() jobItem!: Applicant;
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
	@ViewChild('viewDocumentsModal') viewDocumentsModal: any;
	lastOffer!: JobOffer | undefined;
	activeOffer: JobOffer | undefined;
	isWithdrawButtonLoading = false;

	constructor(
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private jobSeekerJobService: JobSeekerJobsService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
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
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.websiteSettings = settings;
			this.canSeeStages = settings.job_seeker_can_see_stages;
			this.canSeeAllUploadedDocuments = settings.show_candidate_document;
			this.canSeeCurrentProcessStage = settings.job_seeker_can_see_current_process_stage;
			this.candidateCanUpdateJoiningDate = settings.job_seeker_can_update_joining_date;
			this.canRescheduleInterview = settings.job_seeker_can_reschedule_interview;
		});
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
			'job_seeker.withdraw_confirmation_message',
		);
		if (await confirmationModal.result.catch(() => {})) {
			this.isWithdrawButtonLoading = true;
			this.jobSeekerJobService.withdrawJobApplication(this.jobItem._id).subscribe(
				() => {
					this.myJobsUpdated.emit();
					this.toastService.show(this.translateService.instant('job_seeker.withdraw_success_message'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
				() => {
					this.isWithdrawButtonLoading = false;
				},
			);
		}
	}

	openDocsModal(): void {
		this.modalService.open(this.viewDocumentsModal);
	}
	closeViewDocumentsModal(): void {
		this.modalService.dismissAll();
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
}
