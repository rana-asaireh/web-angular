import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { Applicant } from '@shared/models/applicant';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Stage, StageAction } from '@shared/models/stages.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertTemplatesService } from 'src/app/modules/admin/alert-templates/service/alert-templates.service';
import { AlertTemplate } from '@shared/models/templates';
import { DownloadProfileService } from '../../../services/download-profile.service';
import { EMAIL, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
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
	isLoading = false;
	formGroup: FormGroup = new FormGroup({});
	alertTemplate?: AlertTemplate;
	cuurentLanguage = '';
	notifyCandidate: DynamicInput | undefined;
	ability_to_notify_the_candidate_once_move_user_from_stage_to_other!: boolean;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private talentAcquisitionService: TalentAcquisitionService,
		private modal: NgbActiveModal,
		private alertTemplatesService: AlertTemplatesService,
		private downloadProfileService: DownloadProfileService,
		private currentUserService: CurrentUserService,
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
		this.getModalData();
		this.getEmailTemplate();
		this.getWebsiteSettings();
	}

	getEmailTemplate(): void {
		this.alertTemplatesService.getItemByName(this.getStageName()).subscribe((data: AlertTemplate[]) => {
			this.alertTemplate = data[0];
		});
	}

	// This functions is used to get email template name as stored in Database so backend can return the email template settings
	getStageName(): string {
		if (this.nextStage.actions?.length) {
			switch (this.nextStage.actions[0].name) {
				case STAGE_ACTIONS.OFFER_CYCLE:
					return EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_NEXT_STAGE;
				case STAGE_ACTIONS.INTERVIEW:
					return EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_NEXT_STAGE;

				case STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD:
					return EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_ONBOARDING_STAGE;
			}
		}
		if (!this.nextStage.actions?.length) {
			return EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_NEXT_STAGE;
		}
		switch (this.nextStage.order) {
			// Successful stage
			case STAGE_ORDER.SUCCESSFUL:
				return EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_SUCCESSFUL_STAGE;
			// UnSuccessful stage
			case STAGE_ORDER.UNSUCCESSFUL:
				return EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_UNSUCCESSFUL_STAGE;
		}
		return '';
	}

	getModalData(): void {
		this.modalHeader = this.translateService.instant('talent_acquisition.move_to_stage_confirmation_popup_header', {
			next_stage: this.nextStage?.translations?.[this.cuurentLanguage].name || this.nextStage.name,
		});
		this.modalBody = this.translateService.instant('talent_acquisition.move_to_stage_confirmation_popup_body', {
			next_stage: this.nextStage?.translations?.[this.cuurentLanguage].name || this.nextStage.name,
		});
	}

	closeModalFunction(): void {
		this.closeModal.emit();

		this.modal.dismiss(false);
	}

	hideNotifyCandidate(): boolean {
		if (this.nextStage.actions?.length) {
			if (this.nextStage.name === STAGE_ACTIONS.JUNK) {
				return false;
			} else if (
				(this.nextStage.actions[0]?.name === STAGE_ACTIONS.OFFER_CYCLE &&
					!this.ability_to_notify_the_candidate_once_move_user_from_stage_to_other) ||
				(this.nextStage.actions[0]?.name === STAGE_ACTIONS.INTERVIEW &&
					!this.ability_to_notify_the_candidate_once_move_user_from_stage_to_other)
			) {
				return false;
			}
		} else if (
			!this.ability_to_notify_the_candidate_once_move_user_from_stage_to_other &&
			!this.nextStage.actions?.length
		) {
			return false;
		}
		return true;
	}

	onSubmit(): void {
		let htmlProfile = '';
		if (this.nextStage?.actions) {
			if (this.nextStage.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.PROFILE_APPROVAL)) {
				this.downloadProfileService.generatePdfTemplate(this.applicantData.jobseeker).subscribe((data: any) => {
					htmlProfile = data;
				});
			}
		}
		this.isLoading = true;
		this.talentAcquisitionService
			.moveToStage(
				this.applicantData._id,
				this.nextStage._id,
				!!this.formGroup.value.notify_candidate,
				htmlProfile !== '' ? htmlProfile : '',
			)
			.subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.candidate_moved_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.closeModal.emit();
					this.modal.close(true);
					this.candidateMovedToNextStage.emit();
				},
				() => {
					this.isLoading = false;
				},
			);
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
		this.websiteSettingsService.getWebsiteSettings().subscribe(data => {
			this.initNotifyCandidateInput(!data.notify_candidate);
			this.ability_to_notify_the_candidate_once_move_user_from_stage_to_other =
				data?.ability_to_notify_the_candidate_once_move_user_from_stage_to_other;
		});
	}
}
