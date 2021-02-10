import { Injectable } from '@angular/core';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { Datepicker } from '../../../../../shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '../../../../../shared/components/form-inputs/components/dropdown/dropdown';

@Injectable({
	providedIn: 'root',
})
export class SingleRegistrationFieldService {
	constructor() {}

	textFields = ['first_name', 'last_name'];
	datePickerFields = ['birth_date'];
	dropdownFields = ['gender', 'visa_status', 'nationality'];

	generateInputFieldSchema(fieldLabel: string): InputBase {
		if (this.datePickerFields.includes(fieldLabel)) {
			return new Datepicker({
				key: fieldLabel,
				label: fieldLabel,
				value: '',
			});
		} else if (this.dropdownFields.includes(fieldLabel)) {
			return new Dropdown({
				key: fieldLabel,
				label: fieldLabel,
				value: '',
			});
		} else {
			return new TextBox({
				key: fieldLabel,
				label: fieldLabel,
				value: '',
			});
		}
	}
}
