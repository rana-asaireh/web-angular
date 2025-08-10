import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Stage } from '@shared/models/stages.model';
import { STAGE_ORDER } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ShlIntegrationService } from '@modules/v2/jobs-v2/shl-integration/shl-integration.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-move-candidate-to-previous-stage-modal',
	templateUrl: './move-candidate-to-previous-stage-modal.component.html',
	styleUrls: ['./move-candidate-to-previous-stage-modal.component.scss'],
})
export class MoveCandidateToPreviousStageModalComponent implements OnInit {
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() applicantData!: Applicant;
	@Input() previousStage!: Stage;
	@Output() closeModal = new EventEmitter<any>();
	modalHeader = '';
	modalBody = '';
	warningMessage = '';
	modalSchema: ModalWrapper = {
		submitLabel: 'others.yes',
		isCloseButtonShown: false,
		isSubmitButtonShown: false,
	};
	cuurentLanguage = '';
	isStageShl = false;

	constructor(
		private translateService: TranslateService,
		private modal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private shlIntegrationService: ShlIntegrationService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getModalData();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.loadWebsiteSettings().subscribe(settings => {
			this.isStageShl = settings?.shl_settings?.enabled && this.isShlStage();
		});
	}

	isShlStage(): boolean {
		return this.shlIntegrationService.isShlStage({ currentStage: this.applicantData?.current_stage?.stage });
	}

	canMoveCandidate(): boolean {
		return (
			this.applicantData.current_stage.stage.order !== STAGE_ORDER.APPLIED &&
			this.applicantData.current_stage.stage.order !== STAGE_ORDER.REVIEWED
		);
	}

	getModalData(): void {
		this.cuurentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.modalSchema.title = this.translateService.instant(
			'talent_acquisition.back_to_stage_confirmation_popup_header_key',
			{
				previous_stage:
					this.previousStage?.translations?.[this.cuurentLanguage]?.name || this.previousStage.name,
			},
		);
		this.modalBody = this.translateService.instant('talent_acquisition.back_to_stage_confirmation_popup_body_key', {
			previous_stage: this.previousStage?.translations?.[this.cuurentLanguage]?.name || this.previousStage.name,
		});
		this.warningMessage = this.translateService.instant('talent_acquisition.back_to_stage_warning_msg');
	}

	closeModalFunction(): void {
		this.closeModal.emit();
		this.modal.dismiss(false);
	}

	onSubmit(): void {
		this.closeModal.emit();
		this.modal.close(true);
	}
}
