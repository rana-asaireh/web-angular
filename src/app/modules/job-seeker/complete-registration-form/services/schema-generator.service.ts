import { Injectable } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

@Injectable({
	providedIn: 'root',
})
export class SchemaGeneratorService {
	constructor() {}
	textFields = [''];
	datePickerFields = [''];
	checkboxFields = [''];
	radioFields = [''];
	dropdownFields = ['country', 'city'];
	phoneFields = ['mobile_number'];

	generateSchema(fieldLabel: string): InputBase {
		if (this.datePickerFields.includes(fieldLabel)) {
			return new Datepicker({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: 'date',
				validation: {
					required: true,
				},
			});
		} else if (this.dropdownFields.includes(fieldLabel)) {
			return new Dropdown({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: 'dropdown',
				validation: {
					required: true,
				},
				config: {
					isSearchable: true,
				},
			});
		} else if (this.dropdownFields.includes(fieldLabel)) {
			return new Radio({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required: true,
				},
			});
		} else if (this.phoneFields.includes(fieldLabel)) {
			return new PhoneInput({
				key: fieldLabel,
				type: 'phone-input',
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required: true,
				},
			});
		} else {
			return new TextBox({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required: true,
				},
				config: {
					isReadOnly: false,
				},
			});
		}
	}
}
