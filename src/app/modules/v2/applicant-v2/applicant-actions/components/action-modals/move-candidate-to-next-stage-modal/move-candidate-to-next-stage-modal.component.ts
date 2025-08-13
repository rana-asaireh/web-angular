import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { Applicant } from '@shared/models/applicant';
import { ActionCategory, Stage } from '@shared/models/stages.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AlertTemplatesService } from 'src/app/modules/admin/alert-templates/service/alert-templates.service';
import { DownloadProfileService } from 'src/app/modules/admin/talent-acquisition/services/download-profile.service';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { STAGE_ACTIONS, STAGE_EMAIL, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { EditApprovalsModalResultData } from '../edit-approvers-modal/edit-approvers-modal.model';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JobPostListService } from '@modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { JobsV2Service } from '@modules/v2/jobs-v2/jobs-v2.service';
import { JobCloseOptions } from '@shared/models/job-post-item.model';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-move-candidate-to-next-stage-modal',
	templateUrl: './move-candidate-to-next-stage-modal.component.html',
	styleUrls: ['./move-candidate-to-next-stage-modal.component.scss'],
})
export class MoveCandidateToNextStageModalComponent implements OnInit {
	modalHeader = '';
	modalBody = '';
	nextStage!: Stage;
	@Output() closeModal = new EventEmitter<any>();
	@Output() candidateMovedToNextStage = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<EditApprovalsModalResultData>();
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() applicantData!: Applicant;
	@Input() loading = false;
	formGroup: FormGroup = new FormGroup({});
	alertTemplate?: AlertTemplate;
	modalSchema!: ModalWrapper;
	cuurentLanguage = '';
	notifyCandidate: DynamicInput | undefined;
	notifyCandidateOnceMoved!: boolean;
	shouldShowNotifyCandidateCheckBoxInput = false;
	canShowNotifyCcStakeHolder = false;
	shouldCloseJob = false;
	closeJobFormValues?: JobCloseOptions;
	canShowNotifyBccStakeHolder = false;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
		private modal: NgbActiveModal,
		private alertTemplatesService: AlertTemplatesService,
		private downloadProfileService: DownloadProfileService,
		private currentUserService: CurrentUserService,
		private stageBuilderService: StagesBuilderService,
		private talentAcquisitionService: TalentAcquisitionService,
		private jobPostListService: JobPostListService,
		private jobsV2Service: JobsV2Service,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		let cuurentStageIndex = -1;
		this.cuurentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		if (this.applicantData) {
			cuurentStageIndex = this.jobDetails.stages_clone.findIndex(
				stage => stage._id === this.applicantData.current_stage.stage._id,
			);
			this.nextStage = this.jobDetails.stages_clone[cuurentStageIndex + 1];
		}
		this.canShowNotifyCcStakeHolder = !!this.nextStage.cc_stakeholders;
		this.canShowNotifyBccStakeHolder = !!this.nextStage?.bcc_stakeholders;
		this.getModalData();
		this.getEmailTemplate();
		this.getWebsiteSettings();
		this.modalSchema = {
			title: this.modalHeader,
			submitLabel: 'others.yes',
			isCloseButtonShown: false,
			scrollable: false,
		};
	}

	checkShowNotifyCandidateCheckBox(): void {
		this.shouldShowNotifyCandidateCheckBoxInput = !!(
			this.alertTemplate?.email_enabled &&
			this.notifyCandidateOnceMoved &&
			this.shouldShowNotifyCandidateDependingOnStage()
		);
	}

	getEmailTemplate(): void {
		this.alertTemplatesService
			.getItemByName(this.getStageName(this.nextStage))
			.subscribe((data: AlertTemplatesResponse) => {
				this.alertTemplate = data.docs?.[0];
				this.checkShowNotifyCandidateCheckBox();
			});
	}

	// This functions is used to get email template name as stored in Database so backend can return the email template settings
	getStageName(nextStage: any): string {
		return nextStage.actions.length
			? STAGE_EMAIL[nextStage.actions[0].name]
			: [STAGE_ORDER.SUCCESSFUL, STAGE_ORDER.UNSUCCESSFUL].includes(nextStage.order)
			? STAGE_EMAIL[nextStage.order]
			: STAGE_EMAIL.default;
	}

	getModalData(): void {
		this.modalHeader = this.translateService.instant(
			'talent_acquisition.move_to_stage_confirmation_popup_header_key_v1',
			{
				next_stage: this.nextStage?.translations?.[this.cuurentLanguage].name || this.nextStage.name,
			},
		);
		this.modalBody = this.translateService.instant(
			'talent_acquisition.key_move_to_stage_confirmation_popup_body_v1',
			{
				next_stage: this.nextStage?.translations?.[this.cuurentLanguage].name || this.nextStage.name,
			},
		);
	}

	closeModalFunction(): void {
		this.closeModal.emit();

		this.modal.dismiss(false);
	}

	shouldShowNotifyCandidateDependingOnStage(): boolean {
		const nextStageActionsLength = this.nextStage.actions?.length;
		if (nextStageActionsLength) {
			const nextStageActionName = this.nextStage?.actions?.[0]?.name;
			if (
				this.nextStage.name === STAGE_ACTIONS.JUNK ||
				nextStageActionName === STAGE_ACTIONS.OFFER_CYCLE ||
				nextStageActionName === STAGE_ACTIONS.INTERVIEW
			) {
				return false;
			}
		} else if (
			!nextStageActionsLength &&
			![STAGE_ORDER.SUCCESSFUL, STAGE_ORDER.UNSUCCESSFUL].includes(this.nextStage.order)
		) {
			return false;
		}
		return true;
	}

	onCloseJobModalResultUpdated({ formValue }: { formValue?: JobCloseOptions } = {}): void {
		this.shouldCloseJob = !!formValue;
		this.closeJobFormValues = formValue;
		this.handleNextStageActions();
	}

	showVacancyFulfillmentConfirmation(): void {
		this.jobsV2Service
			.openCloseJobPostModal({
				hiringManagers: this.jobDetails?.basic_details?.hiring_managers ?? [],
				body: this.translateService.instant('talent_acquisition.close_job_confirmation_message'),
			})
			.subscribe(
				(formValue: JobCloseOptions) => this.onCloseJobModalResultUpdated({ formValue }),
				() => this.onCloseJobModalResultUpdated(),
			);
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}

		const jobDetailsForVacancy = this.jobDetails as JobPostGETModel;
		const willFulfillAllVacancies = this.jobPostListService.getCurrentSuccessfulCount({
			jobDetails: jobDetailsForVacancy,
			nextStage: this.nextStage,
		});
		willFulfillAllVacancies ? this.showVacancyFulfillmentConfirmation() : this.handleNextStageActions();
	}
	private getCategoriesWithChecklist(): ActionCategory[] {
		return this.nextStage?.categories?.filter(category => category.check_list?.length) || [];
	}

	private handleNextStageActions(): void {
		const nextStageActions = this.nextStage?.actions || [];
		const categoriesWithChecklist = this.getCategoriesWithChecklist();

		if (nextStageActions?.[0]?.name === STAGE_ACTIONS.PROFILE_APPROVAL) {
			this.downloadProfileService.generatePdfTemplate(this.applicantData.jobseeker).subscribe(
				(data: any) => {
					this.closeConfirmationModal({ htmlProfile: data });
				},
				() => {
					this.closeConfirmationModal();
				},
			);
		} else if (
			categoriesWithChecklist?.length &&
			nextStageActions?.[0]?.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD &&
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE_APPROVERS_ON_ONBOARDING_STAGE)
		) {
			this.openEditApprovalModal({ categoriesWithChecklist });
		} else {
			this.closeConfirmationModal();
		}
	}

	openEditApprovalModal({ categoriesWithChecklist }: { categoriesWithChecklist: ActionCategory[] }): void {
		const modalRef = this.talentAcquisitionService.openEditApproversModal({
			stage: {
				...this.nextStage,
				categories: categoriesWithChecklist,
			},
			applicantIds: [this.applicantData._id],
		});

		modalRef.componentInstance.formSubmitted.subscribe((checkListItemApprovers: EditApprovalsModalResultData) => {
			modalRef.componentInstance.loading = true;
			this.closeConfirmationModal({ checkListItemApprovers, modalRef });
		});
	}

	closeConfirmationModal({
		htmlProfile,
		checkListItemApprovers,
		modalRef,
	}: {
		htmlProfile?: string;
		checkListItemApprovers?: EditApprovalsModalResultData;
		modalRef?: NgbModalRef;
	} = {}): void {
		const {
			notify_candidate: notifyCandidate = false,
			cc_stakeholders = false,
			bcc_stakeholders = false,
		} = this.formGroup.value;
		const result = {
			applicantDataId: this.applicantData._id,
			nextStageId: this.nextStage._id,
			cc_stakeholders,
			bcc_stakeholders,
			notifyCandidate,
			htmlProfile,
			check_list_items_approvers: checkListItemApprovers,
			...(cc_stakeholders && this.stageBuilderService.splitStakeholdersEmailsAndRoles(this.formGroup.value)),
			...(bcc_stakeholders && this.stageBuilderService.splitStakeholdersEmailsAndRoles(this.formGroup.value)),
			...(modalRef && {
				setModalLoadingFalse: () => {
					modalRef.componentInstance.loading = false;
				},
			}),
		};
		this.formSubmitted.emit(result);
		this.candidateMovedToNextStage.emit(result);

		if (this.shouldCloseJob && this.closeJobFormValues) {
			this.jobPostListService
				.closeJobPost({
					job_post_id: this.jobDetails._id,
					close_job_params: this.closeJobFormValues,
					move_to_unsuccessful: false,
				})
				.subscribe({
					next: () => {
						this.toastService.showToastMessage({
							message: this.translateService.instant('talent_acquisition.job_post_closed_successfully'),
						});
					},
					error: () => {
						this.toastService.showToastMessage({
							message: this.translateService.instant('talent_acquisition.error_closing_job_post'),
							isWarning: true,
						});
					},
				});
		}

		this.closeModal.emit();
	}

	initNotifyCandidateInput(notifyCandidateValue: boolean): void {
		this.notifyCandidate = {
			key: 'notify_candidate',
			label: 'talent_acquisition.notify_candidate',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: notifyCandidateValue,
			config: {
				hideTopLabel: true,
			},
		};
	}

	getWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.initNotifyCandidateInput(!websiteSettings.notify_candidate);
		this.notifyCandidateOnceMoved = websiteSettings?.notify_candidate_once_moved;
	}
}
