import { Injectable } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { generateDateObject } from '@shared/utilities/dates';

@Injectable({
	providedIn: 'root',
})
export class SchemaGeneratorService {
	constructor() {}
	textFields = ['grade', 'company', 'title'];
	datePickerFields = ['start_date', 'end_date'];
	checkboxFields = ['currently_studying', 'currently_working'];
	dropdownFields = [
		'country',
		'city',
		'university_or_school',
		'field_of_study',
		'educational_qualification',
		'grading_system',
		'sector',
	];
	tagMenuFields = ['roles_and_responsibilities'];
	sliderCheckbox = ['default'];
	phoneFields = ['mobile_number'];

	generateSchema(fieldLabel: string, required: boolean = true, moreInfo: any = ''): InputBase {
		if (this.datePickerFields.includes(fieldLabel)) {
			return new Datepicker({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: moreInfo ? moreInfo : '',
				type: 'date',
				validation: {
					required,
					max: moreInfo ? moreInfo : generateDateObject(new Date()),
				},
			});
		} else if (this.dropdownFields.includes(fieldLabel)) {
			return new Dropdown({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: 'dropdown',
				validation: {
					required,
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
					required,
				},
			});
		} else if (this.phoneFields.includes(fieldLabel)) {
			return new PhoneInput({
				key: fieldLabel,
				type: 'phone-input',
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required,
				},
			});
		} else if (this.checkboxFields.includes(fieldLabel)) {
			return new Checkbox({
				key: fieldLabel,
				value: false,
				label: 'job_seeker.' + fieldLabel,
				config: {
					hideTopLabel: true,
				},
			});
		} else if (this.sliderCheckbox.includes(fieldLabel)) {
			return new Checkbox({
				key: fieldLabel,
				value: false,
				label: 'job_seeker.' + fieldLabel,
				config: {
					hideTopLabel: true,
					isSwitch: true,
					noSpacing: true,
					classes: 'text-capitalize',
				},
			});
		} else if (this.tagMenuFields.includes(fieldLabel)) {
			return new Dropdown({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: 'dropdown',
                validation: {
					required,
				},
				config: {
					isTagMenu: true,
					canClearAll: false,
                    customTagHint: 'others.press_enter_to_add'
				},
			});
		} else {
			return new TextBox({
				key: fieldLabel,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: fieldLabel === 'grade' ? 'number' : 'text',
				validation: {
					required,
				},
				config: {
					isReadOnly: false,
				},
			});
		}
	}
}
