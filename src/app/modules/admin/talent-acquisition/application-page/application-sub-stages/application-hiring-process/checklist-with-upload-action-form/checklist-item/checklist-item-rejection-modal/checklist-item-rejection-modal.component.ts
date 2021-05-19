import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-checklist-item-rejection-modal',
	templateUrl: './checklist-item-rejection-modal.component.html',
	styleUrls: ['./checklist-item-rejection-modal.component.scss'],
})
export class ChecklistItemRejectionModalComponent implements OnInit {
	@Output() dismissModal = new EventEmitter();
	@Output() submitModal = new EventEmitter();
	formGroup: FormGroup = new FormGroup({});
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
			this.submitModal.emit(this.formGroup.value);
		}
	}
}
