import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-input-builder-modal',
	templateUrl: './input-builder-modal.component.html',
	styleUrls: ['./input-builder-modal.component.scss'],
})
export class InputBuilderModalComponent implements OnInit {
	@Input() inputData: DynamicInput | undefined;
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Input() action = 'create';
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}

	formatPayLoad(): any {
		const formValues = this.formGroup.value;
		return {
			placeholder: formValues.inputPlaceHolder ? formValues.inputPlaceHolder : '',
			label: formValues.inputLabel,
			type: formValues.inputTypes,
			with_comment: formValues.withComment || false,
			validations: {
				exists: !!formValues.isRequired,
			},
			options: formValues.inputValues.map((option: any) => {
				return {
					option: option.choice,
				};
			}),
		};
	}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			this.activeModal.close({ value: this.formatPayLoad(), action: this.action });
		}
	}
}
