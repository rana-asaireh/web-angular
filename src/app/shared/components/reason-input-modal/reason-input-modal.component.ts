import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TextArea } from '../form-inputs/components/textarea/textarea';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';
import { EmailTemplatesService } from 'src/app/modules/admin/email-templates/service/email-templates.service';
import { EmailTemplate } from '@shared/models/templates';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { EMAIL } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-reason-input-modal',
	templateUrl: './reason-input-modal.component.html',
	styleUrls: ['./reason-input-modal.component.scss'],
})
export class ReasonInputModalComponent implements OnInit {
	@Input() config = {
		labels: {
			modalTitle: '',
			textAreaLabel: '',
			confirmButtonLabel: '',
			cancelButtonLabel: '',
		},
		validation: {},
	};
	@Input() enableNotifyCandidate = false;
	@Output() confirm = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: this.config.labels.modalTitle,
		submitLabel: this.config.labels.confirmButtonLabel,
		isCloseButtonShown: false,
	};
	formGroup = new FormGroup({});
	comment!: InputBase<string>;
	emailTemplate: EmailTemplate = {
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

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public modal: NgbActiveModal,
		private emailTemplatesService: EmailTemplatesService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.comment = new TextArea({
			key: 'comment',
			label: this.config.labels.textAreaLabel,
			config: {
				rows: 5,
			},
			validation: this.config.validation,
		});
		this.formGroup.addControl(this.comment.key, this.inputsGenerator.generateFormControl(this.comment));
		if (this.currentUserService.getUserType() === USER_TYPES.ADMIN) {
			this.getEmailTemplate();
		}
	}

	getEmailTemplate(): void {
		this.emailTemplatesService
			.getItemByName(EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_UNSUCCESSFUL_STAGE)
			.subscribe((data: EmailTemplate[]) => {
				this.emailTemplate = data[0];
			});
	}
	confirmClicked(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			if (!this.enableNotifyCandidate) {
				this.confirm.emit(this.formGroup.value.comment);
				this.modal.close(this.formGroup.value);
			} else {
				this.modal.close(this.formGroup.value);
				this.confirm.emit(this.formGroup.value);
			}
		}
	}

	closeClicked(): void {
		this.modal.dismiss();
		this.closeModal.emit();
	}
}
