import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_INPUTS_ICONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-form-builder-available-inputs-list',
	templateUrl: './form-builder-available-inputs-list.component.html',
	styleUrls: ['./form-builder-available-inputs-list.component.scss'],
})
export class FormBuilderAvailableInputsListComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() availableInputsList: DynamicInput[] = [];
	icons = INPUT_BUILDER_INPUTS_ICONS;
	constructor() {}

	ngOnInit(): void {}
}
