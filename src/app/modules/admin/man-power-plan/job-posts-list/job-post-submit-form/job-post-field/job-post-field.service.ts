import { Injectable } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Injectable({
	providedIn: 'root',
})
export class JobPostFieldService {
	public textFields = [];
	public numberFields = ['numberOfVacancies', 'expectedMonthlySalary'];
	public datePickerFields = ['jobStartDate', 'jobExpiryDate', 'yearsOfExperienceFrom', 'yearsOfExperienceTo'];
	public dropdownFields = [
		'jobType',
		'countryOfTheJob',
		'cityOfTheJob',
		'sector',
		'functionalArea',
		'minimumEducation',
		'experienceLevel',
	];
	public checkboxFields: string[] = [];
	public radioButtons: string[] = [];

	constructor() {}

	generateInputFieldSchema(fieldName: string): InputBase {
		if (this.datePickerFields.includes(fieldName)) {
			return new Datepicker({
				key: fieldName,
				label: 'man_power_plan.' + fieldName,
				value: '',
			});
		} else if (this.dropdownFields.includes(fieldName)) {
			return new Dropdown({
				key: fieldName,
				label: 'man_power_plan.' + fieldName,
				value: '',
				config: {
					isSearchable: true,
				},
			});
		} else if (this.checkboxFields.includes(fieldName)) {
			return new Checkbox({
				key: fieldName,
				label: 'man_power_plan.' + fieldName,
				value: false,
			});
		} else if (this.radioButtons.includes(fieldName)) {
			return new Radio({
				key: fieldName,
				label: 'man_power_plan.' + fieldName,
				value: false,
			});
		} else if (this.numberFields.includes(fieldName)) {
			return new TextBox({
				key: fieldName,
				label: 'man_power_plan.' + fieldName,
				value: '',
				type: 'number',
			});
		} else {
			return new TextBox({
				key: fieldName,
				label: 'man_power_plan.' + fieldName,
				value: '',
			});
		}
	}

	getInputWidth(fieldName: string): string {
		if (this.datePickerFields.includes(fieldName)) {
			return 'col mw-12_5';
		} else {
			return 'col-3';
		}
	}
}
