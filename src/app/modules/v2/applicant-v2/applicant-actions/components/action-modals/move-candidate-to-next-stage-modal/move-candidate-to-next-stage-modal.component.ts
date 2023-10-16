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
import { AlertTemplate } from '@shared/models/templates';
import { DownloadProfileService } from 'src/app/modules/admin/talent-acquisition/services/download-profile.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { STAGE_ACTIONS, STAGE_EMAIL, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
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
	formGroup: FormGroup = new FormGroup({});
	alertTemplate?: AlertTemplate;
	modalSchema!: ModalWrapper;
	cuurentLanguage = '';
	notifyCandidate: DynamicInput | undefined;
	notifyCandidateOnceMoved!: boolean;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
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
		this.modalSchema = {
			title: this.modalHeader,
			submitLabel: 'others.yes',
			isCloseButtonShown: false,
		};
	}

	getEmailTemplate(): void {
		this.alertTemplatesService
			.getItemByName(this.getStageName(this.nextStage))
			.subscribe((data: AlertTemplate[]) => {
				this.alertTemplate = data[0];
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
		// this.translateService.stream('talent_acquisition.move_to_stage_confirmation_popup_header', {
		// 	next_stage: this.nextStage?.translations?.[this.cuurentLanguage].name || this.nextStage.name,
		// }).subscribe((translated: string) => {

		// 	this.modalHeader =translated
		// 	// 	this.modalHeader = this.translateService.instant('talent_acquisition.move_to_stage_confirmation_popup_header', {
		// 	// 		next_stage: this.nextStage?.translations?.[this.cuurentLanguage].name || this.nextStage.name,
		// 	// 	});

		// 		console.log(translated,this.nextStage?.translations?.[this.cuurentLanguage].name || this.nextStage.name);

		// });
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
			if (
				this.nextStage.name === STAGE_ACTIONS.JUNK ||
				(this.nextStage.actions[0]?.name === STAGE_ACTIONS.OFFER_CYCLE && !this.notifyCandidateOnceMoved) ||
				(this.nextStage.actions[0]?.name === STAGE_ACTIONS.INTERVIEW && !this.notifyCandidateOnceMoved)
			) {
				return false;
			}
		} else if (
			!this.notifyCandidateOnceMoved &&
			!this.nextStage.actions?.length &&
			![STAGE_ORDER.SUCCESSFUL, STAGE_ORDER.UNSUCCESSFUL].includes(this.nextStage.order)
		) {
			return false;
		}
		return true;
	}

	onSubmit(): void {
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
		const result = {
			applicantDataId: this.applicantData._id,
			nextStageId: this.nextStage._id,
			notifyCandidate: !!this.formGroup.value.notify_candidate,
			htmlProfile,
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
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.initNotifyCandidateInput(!data.notify_candidate);
			this.notifyCandidateOnceMoved = data?.notify_candidate_once_moved;
		});
	}
}
