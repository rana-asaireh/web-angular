import { Injectable } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { generateDateObject } from '@shared/utilities/dates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { SchemaGeneratorService } from '../../../services/schema-generator.service';

@Injectable({
	providedIn: 'root',
})
export class SingleProfileFieldService {
	constructor(private schemaGeneratorService: SchemaGeneratorService) {}

	textFields = ['first_name', 'last_name', 'email', 'home_address'];
	datePickerFields = ['date_of_birth'];
	dropdownFields = [
		'gender',
		'marital_status',
		'current_country_of_residence',
		'current_city_of_residence',
		'visa_status',
		'nationality',
	];
	phoneFields = ['mobile_number'];

	generateInputFieldSchema(fieldLabel: string, validations: any, websiteSettings: WebsiteSettings): InputBase {
		if (this.datePickerFields.includes(fieldLabel)) {
			return new Datepicker({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: 'date',
				validation: {
					required: validations?.exists,
					max: generateDateObject(new Date()),
				},
			});
		} else if (this.dropdownFields.includes(fieldLabel)) {
			let value = '';
			let currentOption = null;
			if (
				fieldLabel === 'current_country_of_residence' &&
				websiteSettings?.default_values?.jobseeker_country_of_residence
			) {
				value = websiteSettings.default_values.jobseeker_country_of_residence._id;
				currentOption = {
					id: -1,
					key: websiteSettings.default_values.jobseeker_country_of_residence._id,
					value: websiteSettings.default_values.jobseeker_country_of_residence.job_seeker,
				};
			} else if (fieldLabel === 'nationality' && websiteSettings?.default_values?.jobseeker_nationality) {
				value = websiteSettings.default_values?.jobseeker_nationality._id;
				currentOption = {
					id: -1,
					key: websiteSettings.default_values.jobseeker_nationality._id,
					value: websiteSettings.default_values.jobseeker_nationality.job_seeker,
				};
			}
			return new Dropdown({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value,
				type: 'dropdown',
				validation: {
					required: validations?.exists,
				},
				config: {
					isSearchable: true,
					...{ currentOption },
					translationsPrefix: this.schemaGeneratorService.mapTranslationsPrefix(fieldLabel),
				},
			});
		} else if (this.dropdownFields.includes(fieldLabel)) {
			return new Radio({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required: validations?.exists,
				},
			});
		} else if (this.phoneFields.includes(fieldLabel)) {
			return new PhoneInput({
				key: fieldLabel,
				type: 'phone-input',
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required: validations?.exists,
				},
			});
		} else {
			return new TextBox({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required: validations?.exists,
				},
				config: {
					isReadOnly: false,
				},
			});
		}
	}
}
