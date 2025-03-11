import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TextArea } from '../form-inputs/components/textarea/textarea';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';
import { AlertTemplatesService } from 'src/app/modules/admin/alert-templates/service/alert-templates.service';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';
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
	@Input() loading = false;
	@Output() confirm = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema!: ModalWrapper;
	formGroup = new FormGroup({});
	comment!: InputBase<string>;
	alertTemplate?: AlertTemplate;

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
		private alertTemplatesService: AlertTemplatesService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.config.labels.modalTitle || 'talent_acquisition.reason_v2',
			submitLabel: this.config.labels.confirmButtonLabel,
			isCloseButtonShown: true,
		};

		this.comment = new TextArea({
			key: 'comment',
			placeholder: 'others.enter_v2',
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
		this.alertTemplatesService
			.getItemByName(EMAIL.YOUR_JOB_APPLICATION_HAS_BEEN_MOVED_TO_UNSUCCESSFUL_STAGE)
			.subscribe((data: AlertTemplatesResponse) => {
				this.alertTemplate = data.docs?.[0];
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
