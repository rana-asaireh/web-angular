import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, OnInit } from '@angular/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-checklist-item-rejection-modal',
	templateUrl: './checklist-modal.component.html',
	styleUrls: ['./checklist-modal.component.scss'],
})
export class ChecklistModalComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.document_confirmation_message_rejection',
		submitLabel: 'others.ok',
		type: 'submit',
		submitDisabled: false,
	};
	rejectionReason: InputBase<string> = new TextBox({
		key: 'reason',
		label: '',
		value: '',
		placeholder: 'talent_acquisition.rejection_reason_placeholder',
		validation: {
			required: true,
			min: 10,
		},
		config: {
			hideTopLabel: true,
		},
	});
	constructor(public modal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.rejectionReason]);
	}
	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.formGroup.value);
		}
	}
}
