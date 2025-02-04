import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { Applicant } from '@shared/models/applicant';
import { Stage, StageAction } from '@shared/models/stages.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertTemplatesService } from 'src/app/modules/admin/alert-templates/service/alert-templates.service';
import { DownloadProfileService } from 'src/app/modules/admin/talent-acquisition/services/download-profile.service';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { STAGE_ACTIONS, STAGE_EMAIL, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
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
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() applicantData!: Applicant;
	formGroup: FormGroup = new FormGroup({});
	alertTemplate?: AlertTemplate;
	modalSchema!: ModalWrapper;
	cuurentLanguage = '';
	notifyCandidate: DynamicInput | undefined;
	notifyCandidateOnceMoved!: boolean;
	shouldShowNotifyCandidateCheckBoxInput = false;
	canShowNotifyCcStakeHolder = false;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
		private modal: NgbActiveModal,
		private alertTemplatesService: AlertTemplatesService,
		private downloadProfileService: DownloadProfileService,
		private currentUserService: CurrentUserService,
		private stageBuilderService: StagesBuilderService,
	) {}

	ngOnInit(): void {
		let cuurentStageIndex = -1;
		this.cuurentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.canShowNotifyCcStakeHolder = this.currentUserService.hasPermission(ADMIN_ROLES.ABILITY_TO_CREATE_TAGS);
		if (this.applicantData) {
			cuurentStageIndex = this.jobDetails.stages_clone.findIndex(
				stage => stage._id === this.applicantData.current_stage.stage._id,
			);
			this.nextStage = this.jobDetails.stages_clone[cuurentStageIndex + 1];
		}
		this.getModalData();
		this.getEmailTemplate();
		this.getWebsiteSettings();
		this.modalSchema = {
			title: this.modalHeader,
			submitLabel: 'others.yes',
			isCloseButtonShown: false,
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

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		let htmlProfile = '';
		if (
			this.nextStage?.actions &&
			this.nextStage.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.PROFILE_APPROVAL)
		) {
			this.downloadProfileService.generatePdfTemplate(this.applicantData.jobseeker).subscribe(
				(data: any) => {
					htmlProfile = data;
					this.closeConfirmationModal(htmlProfile);
				},
				() => {
					this.closeConfirmationModal();
				},
			);
		} else {
			this.closeConfirmationModal();
		}
	}

	closeConfirmationModal(htmlProfile?: string): void {
		const { notifyCandidate = false, cc_stakeholders = false } = this.formGroup.value;
		const result = {
			applicantDataId: this.applicantData._id,
			nextStageId: this.nextStage._id,
			cc_stakeholders,
			notifyCandidate,
			htmlProfile,
			...(cc_stakeholders && this.stageBuilderService.splitStakeholdersEmailsAndRoles(this.formGroup.value)),
		};
		this.modal.close(result);
		this.candidateMovedToNextStage.emit(result);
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
