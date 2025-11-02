import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';
import { AlertTemplatesService } from 'src/app/modules/admin/alert-templates/service/alert-templates.service';
import { ALL_OPTIONS_ID, EMAIL } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES, REJECTION_REASON } from '@shared/constants/inputs';
import { CAUSED_BY } from '@shared/constants/stages';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { StakeholdersService } from '@modules/v2/cc-stakeholder/components/cc-stakeholder/stakeholders.service';

@Component({
	selector: 'hyr-move-to-unsuccessful-modal',
	templateUrl: './move-to-unsuccessful-modal.component.html',
	styleUrls: ['./move-to-unsuccessful-modal.component.scss'],
})
export class MoveToUnsuccessfulModalComponent implements OnInit {
	@Input() stage: Stage | null = null;
	@Input() notifyCandidateWebsiteSettings!: boolean;
	@Input() shareRejectionReasonEnabled!: boolean;
	ALL_OPTIONS_ID = ALL_OPTIONS_ID;
	alertTemplate?: AlertTemplate;
	modalSchema!: ModalWrapper;
	emailTemplate: AlertTemplate = {
		_id: '',
		content: '',
		name: '',
		subject: '',
		email_variables: [],
		email_enabled: false,
	};
	reason: DynamicInput = {
		key: 'reason',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		label: 'talent_acquisition.reason_v2',
		validations: {
			exists: true,
		},
	};
	rejectedBy: DynamicInput = {
		label: 'talent_acquisition.rejected_by',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'caused_by',
		config: {
			radioListClasses: 'flex-row',
			hideTopLabel: false,
		},
		validations: {
			exists: true,
		},
		options: Object.values(CAUSED_BY).map((value: string) => {
			return {
				_id: value,
				option: value,
				label: this.translateService.instant(`talent_acquisition.${value}`),
			};
		}),
	};
	rejectionReason: DynamicInput = {
		key: 'rejection_reason',
		label: 'talent_acquisition.rejection_reason',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: REJECTION_REASON,
		validations: {
			exists: true,
		},
	};

	notifyCandidate: DynamicInput = {
		key: 'notify_candidate',
		label: 'talent_acquisition.notify_candidate',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,

		config: {
			hideTopLabel: true,
		},
	};
	sendRejectionReasonInput: DynamicInput = {
		key: 'share_rejection_reason',
		label: 'talent_acquisition.share_rejection_reason',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
		},
	};
	formGroup: FormGroup = new FormGroup({});
	currentLanguage = '';

	constructor(
		public modal: NgbActiveModal,
		private translateService: TranslateService,
		private ref: ChangeDetectorRef,
		private alertTemplatesService: AlertTemplatesService,
		private currentUserService: CurrentUserService,
		private stakeholderService: StakeholdersService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.modalSchema = {
			title: this.translateService.instant('talent_acquisition.move_to_stage', {
				stage: this.stage?.translations?.[this.currentLanguage].name || this.stage?.name,
			}),
			submitLabel: 'talent_acquisition.move',
			closeLabel: 'others.cancel',
			scrollable: false,
		};
		this.ref.detectChanges();
		this.formGroup.patchValue({
			[this.rejectedBy.key]: CAUSED_BY.APPLICANT,
		});
		this.getEmailTemplate();
		if (this.notifyCandidateWebsiteSettings) {
			this.changeNotifyCandidateValue();
		}
	}

	changeNotifyCandidateValue(): void {
		this.notifyCandidate = { ...this.notifyCandidate, value: false };
	}

	getEmailTemplate(): void {
		this.alertTemplatesService
			.getItemByName(EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_UNSUCCESSFUL_STAGE)
			.subscribe((data: AlertTemplatesResponse) => {
				this.alertTemplate = data.docs?.[0];
			});
	}

	rejectionReasonChanged(): void {
		if (this.formGroup.value.rejection_reason !== ALL_OPTIONS_ID) {
			this.formGroup.removeControl(this.reason.key);
		}
	}

	confirmClicked(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.stakeholderService.prepareDataForSubmission({ formValue: this.formGroup.value }));
		}
	}

	closeClicked(): void {
		this.modal.dismiss();
	}
}
