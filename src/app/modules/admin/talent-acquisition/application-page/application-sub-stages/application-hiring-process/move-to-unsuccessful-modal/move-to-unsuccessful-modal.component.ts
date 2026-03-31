import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';
import { AlertTemplatesService } from 'src/app/modules/admin/alert-templates/service/alert-templates.service';
import { EMAIL } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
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
	@Input() isCourseApplicationSide = false;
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
			removeControllerOnDestroy: true,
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
