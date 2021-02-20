import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-personal-information-form',
	templateUrl: './personal-information-form.component.html',
	styleUrls: ['./personal-information-form.component.scss'],
})
export class PersonalInformationFormComponent implements OnInit, OnChanges {
	@Input() fields: any;
	@Input() sectionFormData: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	selectedCountryId = '';

	constructor() {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		this.formGroup.addControl('personal_information', new FormGroup({}));
		console.log(changes.sectionFormData.currentValue);
	}

	get personalInformation(): any {
		return this.formGroup.get('personal_information') as FormGroup;
	}

	countryChanged(id: string): void {
		this.selectedCountryId = id;
	}

	checkFieldAvailable(fieldName: string): boolean {
		return this.fields.filter((field: any) => field.name === fieldName);
	}
}
