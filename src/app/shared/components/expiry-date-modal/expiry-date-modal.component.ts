import { Component, OnInit } from '@angular/core';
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
export class ExpiryDateModalComponent implements OnInit {
	constructor(public modal: NgbActiveModal) {}
	formGroup = new FormGroup({});
	expiryDate: DynamicInput = {
		key: 'expiryDate',
		label: 'test',
		type: INPUT_BUILDER_TYPES.DATE,
		value: generateDateObject(new Date()),
		validations: {
			exists: true,
			min: generateDateObject(new Date()),
		},
	};
	modalTypes = MODAL_TYPES;
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.select_expiry_date',
		submitLabel: 'others.submit',
		isCloseButtonShown: false,
		type: 'danger',
	};

	ngOnInit(): void {}
	submitForm(): void {
		// ::TODO: uncomment if statment
		// if(this.formGroup.valid){

		// }
		this.modal.close(this.formGroup.value);
	}
}
