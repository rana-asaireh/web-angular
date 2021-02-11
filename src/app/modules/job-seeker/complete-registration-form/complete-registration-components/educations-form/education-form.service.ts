import { Injectable } from '@angular/core';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { Datepicker } from '../../../../../shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '../../../../../shared/components/form-inputs/components/dropdown/dropdown';
import { Checkbox } from '../../../../../shared/components/form-inputs/components/checkbox/checkbox';

@Injectable({
	providedIn: 'root',
})
export class EducationFormService {
	constructor() {}

	textFields = ['university_or_school', 'field_of_study'];
	datePickerFields = ['start_date', 'end_date'];
	dropdownFields = ['country', 'city', 'educational_qualification', 'grading_system'];
	checkboxFields = ['currently_studying'];

	generateInputFieldSchema(fieldLabel: string = ''): InputBase {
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
		} else if (this.checkboxFields.includes(fieldLabel)) {
			return new Checkbox({
				key: fieldLabel,
				label: fieldLabel,
				value: false,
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
