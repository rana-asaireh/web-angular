import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { generateDateObject } from '@shared/utilities/dates';
import { MODAL_TYPES } from '../modal/modal.component';

@Component({
	selector: 'hyr-expiry-date-modal',
	templateUrl: './expiry-date-modal.component.html',
	styleUrls: ['./expiry-date-modal.component.scss'],
})
export class ExpiryDateModalComponent {
	constructor(public modal: NgbActiveModal) {}
	formGroup = new FormGroup({});
	expiryDate: DynamicInput = {
		key: 'expiryDate',
		label: '',
		type: INPUT_BUILDER_TYPES.DATE,
		value: generateDateObject(new Date().setDate(new Date().getDate() + 1)),
		answer: generateDateObject(new Date().setDate(new Date().getDate() + 1)),
		validations: {
			exists: true,
			min: generateDateObject(new Date().setDate(new Date().getDate() + 1)),
		},
		config: {
			defaultEmpty: false,
		},
	};
	modalTypes = MODAL_TYPES;
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.select_expiry_date',
		submitLabel: 'others.submit',
		isCloseButtonShown: false,
		scrollable: false,
	};

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		// ::TODO: uncomment if statment
		if (this.formGroup.valid) {
			this.modal.close({ data: this.formGroup.value });
		}
	}
}
