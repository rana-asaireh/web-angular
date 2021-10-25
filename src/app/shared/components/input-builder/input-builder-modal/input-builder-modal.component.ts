import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { InputBuilderService } from '../input-builder.service';

@Component({
	selector: 'hyr-input-builder-modal',
	templateUrl: './input-builder-modal.component.html',
	styleUrls: ['./input-builder-modal.component.scss'],
})
export class InputBuilderModalComponent implements OnInit {
	@Input() inputData: DynamicInput | undefined;
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Input() availableInputTypes = {
		text_box: true,
		single_option: true,
		multiple_options: true,
		dropdown_values: true,
		dropdown_list: true,
		visa_dropdown: false,
	};
	@Input() action = 'create';
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});

	constructor(public activeModal: NgbActiveModal, private inputBuilderService: InputBuilderService) {}

	ngOnInit(): void {}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			this.activeModal.close({
				value: this.inputBuilderService.formatPayLoad(this.formGroup),
				action: this.action,
			});
		}
	}
}
