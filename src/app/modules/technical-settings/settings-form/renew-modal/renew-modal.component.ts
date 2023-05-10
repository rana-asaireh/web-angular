import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-renew-modal',
	templateUrl: './renew-modal.component.html',
	styleUrls: ['./renew-modal.component.scss'],
})
export class RenewModalComponent {
	@Output() closeModal = new EventEmitter<any>();
	@Output() submitClicked = new EventEmitter<any>();

	formGroup: FormGroup = new FormGroup({});
	systemRemainingDays: DynamicInput = {
		key: 'system_remaining_days',
		label: 'technical_settings.system_remaining_days',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
			isInteger: true,
			min: 1,
		},
	};

	onSubmit(): void {
		this.submitClicked.emit(Number(this.formGroup.getRawValue().system_remaining_days));
	}
}
