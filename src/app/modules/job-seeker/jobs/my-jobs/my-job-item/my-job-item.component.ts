import { ToastService } from '@shared/services/toast/toast.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Applicant, Stage2 } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { UpdateJoiningDateComponent } from '@shared/components/update-joining-date/update-joining-date.component';
import { ApplicationDetailService } from 'src/app/modules/admin/talent-acquisition/application-page/application-detail.service';
@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit {
	@Input() jobItem!: Applicant;
	@Output() offerUpdated = new EventEmitter();
	public isCollapsed = true;
	stageActions = STAGE_ACTIONS;
	currentStage: Stage | null = null;
	canSeeStages = true;
	canSeeAllUploadedDocuments = true;
	candidateCanUpdateJoiningDate = true;
	@ViewChild('viewDocumentsModal') viewDocumentsModal: any;

	constructor(
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private jobSeekerJobService: JobSeekerJobsService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private applicationDetailService: ApplicationDetailService,
	) {}

	ngOnInit(): void {
		this.jobItem.stages = (this.jobItem.stages as Array<Stage2>).reverse();
		this.currentStage =
			this.jobItem.job_post?.stages_clone?.find((stage: Stage) => {
				return stage._id === this.jobItem.current_stage.stage?._id;
			}) || null;
		this.replaceJunkStageWithUnsuccessfulStageIfNeeded(this.jobItem);
		this.removeJunkStageFromArrowStepperForJobSeeker(this.jobItem.job_post.stages_clone);
		this.getWebsiteSettings();
	}

	removeJunkStageFromArrowStepperForJobSeeker(stages: Stage[]): void {
		if (
			stages[stages.length - 1].order === STAGE_ORDER.JUNK &&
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
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.canSeeStages = settings.job_seeker_can_see_stages;
			this.canSeeAllUploadedDocuments = settings.show_candidate_document;
			this.candidateCanUpdateJoiningDate = settings.job_seeker_can_update_joining_date;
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
			this.jobSeekerJobService.withdrawJobApplication(this.jobItem._id).subscribe(() => {
				this.toastService.show(this.translateService.instant('job_seeker.withdraw_success_message'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		}
	}

	openDocsModal(): void {
		this.modalService.open(this.viewDocumentsModal);
	}
	closeViewDocumentsModal(): void {
		this.modalService.dismissAll();
	}

	openUpdateJoiningDateModal(): void {
		const offerId = this.jobItem.job_offers?.[this.jobItem.job_offers?.length - 1]._id || '';
		this.applicationDetailService
			.requiredApproveOfferFields({ offerId, query: 'signature=true&joining_date=true' })
			.subscribe(data => {
				const modalReference = this.modalService.open(UpdateJoiningDateComponent, {
					ariaLabelledBy: 'modal-basic-title',
					centered: true,
				});
				if (data.joining_date) {
					modalReference.componentInstance.allowedJoiningDates = this.currentStage?.allowed_joining_days;
				}
				modalReference.componentInstance.jobItem = this.jobItem;
				modalReference.componentInstance.joiningDateChanged.subscribe((value: any) => {
					this.jobSeekerJobService
						.updateJobSeekerJoiningDate({
							joining_date: value.joiningDate,
							offerId,
						})
						.subscribe(
							(_: any) => {
								this.toastService.show('job_seeker.joining_date_updated_successfuly', {
									classname: 'bg-success text-light',
								});
								this.offerUpdated.emit();
							},
							err => {
								this.toastService.show(err.error.error, {
									classname: 'bg-danger text-light',
								});
							},
						);
				});
			});
	}
}
