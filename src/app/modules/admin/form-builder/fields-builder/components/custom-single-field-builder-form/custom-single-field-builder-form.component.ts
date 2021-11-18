import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-custom-single-field-builder-form',
	templateUrl: './custom-single-field-builder-form.component.html',
	styleUrls: ['./custom-single-field-builder-form.component.scss'],
})
export class CustomSingleFieldBuilderFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	@Input() inputData: DynamicInput | undefined;
	@Input() isInputRequired = true;
	@Output() formSubmitted = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}
}
