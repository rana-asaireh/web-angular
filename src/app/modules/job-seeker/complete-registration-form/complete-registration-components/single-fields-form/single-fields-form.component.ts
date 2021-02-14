import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-single-fields-form',
	templateUrl: './single-fields-form.component.html',
	styleUrls: ['./single-fields-form.component.scss'],
})
export class SingleFieldsFormComponent implements OnInit {
	@Input() fields: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	selectedCountryId = '';

	constructor() {}

	ngOnInit(): void {}

	countryChanged(id: string): void {
		this.selectedCountryId = id;
	}

	checkFieldAvailable(fieldName: string): boolean {
		return this.fields.filter((field: any) => field.name === fieldName);
	}
}
