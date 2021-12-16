import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { InputBuilderService } from '../input-builder.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants';

@Component({
	selector: 'hyr-input-builder-modal',
	templateUrl: './input-builder-modal.component.html',
	styleUrls: ['./input-builder-modal.component.scss'],
})
export class InputBuilderModalComponent implements OnInit {
	@Input() inputData: DynamicInput | undefined;
	@Input() hideMainFields = false;
	@Input() showValidations = false;
	@Input() showDependency = false;
	@Input() isInputRequired = true;
	@Input() formFields: DynamicInput[] | undefined;
	@Input() availableInputTypes: string[] = [
		INPUT_BUILDER_TYPES.TEXT_INPUT,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
	];
	@Input() action = 'create';
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});

	constructor(public activeModal: NgbActiveModal, private inputBuilderService: InputBuilderService) {}

	ngOnInit(): void {
		if (this.inputData && this.inputData.label) {
			this.action = 'update';
		}
	}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.activeModal.close({
				value: this.inputBuilderService.formatPayLoad(this.formGroup),
				action: this.action,
			});
		}
	}
}
