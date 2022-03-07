import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-personal-information-form',
	templateUrl: './personal-information-form.component.html',
	styleUrls: ['./personal-information-form.component.scss'],
})
export class PersonalInformationFormComponent implements OnInit, OnChanges {
	@Input() fields: any;
	@Input() sectionFormData: any;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() websiteSettings!: WebsiteSettings;
	selectedCountryId = '';
	selectedNationalityId = '';

	constructor() {}

	ngOnInit(): void {
		this.checkNationalityDefaultValue();
	}

	ngOnChanges(): void {
		this.formGroup.addControl('personal_information', new FormGroup({}));
	}

	checkNationalityDefaultValue(): void {
		const NationalityHasPreviousValue = this.fields.some(
			(field: any) => field.name === 'nationality' && field.name?.value,
		);
		if (!NationalityHasPreviousValue) {
			if (this.websiteSettings.default_values?.jobseeker_nationality) {
				this.selectedNationalityId = this.websiteSettings.default_values?.jobseeker_nationality._id;
			}
		}
	}

	get personalInformation(): any {
		return this.formGroup.get('personal_information') as FormGroup;
	}

	countryChanged(id: string): void {
		this.selectedCountryId = id;
	}

	nationalityChanged(id: string): void {
		this.selectedNationalityId = id;
	}

	checkFieldAvailable(fieldName: string): boolean {
		return this.fields.some((field: any) => field.name === fieldName);
	}
}
