import { Injectable } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';

@Injectable({
	providedIn: 'root',
})
export class SchemaGeneratorService {
	constructor() {}
	textFields = ['grade', 'company', 'job'];
	datePickerFields = ['start_date', 'end_date'];
	checkboxFields = ['currently_studying', 'currently_working'];
	dropdownFields = ['country', 'city', 'field_of_study', 'educational_qualification', 'grading_system', 'sector'];
	tagMenuFields = ['university_or_school'];
	sliderCheckbox = ['default'];
	phoneFields = ['mobile_number'];
	textAreaFields = ['roles_and_responsibilities'];
	generateSchema(
		key: string,
		required: boolean = true,
		moreInfo: any = '',
		fieldLabel = '',
		config = {},
		validation = {},
	): InputBase {
		fieldLabel = fieldLabel ? fieldLabel : key;
		if (this.datePickerFields.includes(key)) {
			return new Datepicker({
				key,
				label: 'job_seeker.' + fieldLabel,
				value: moreInfo ? moreInfo : '',
				type: 'date',
				validation: {
					required,
					max: moreInfo,
				},
			});
		} else if (this.dropdownFields.includes(key)) {
			return new Dropdown({
				key,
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
		} else if (this.dropdownFields.includes(key)) {
			return new Radio({
				key,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required,
				},
			});
		} else if (this.phoneFields.includes(key)) {
			return new PhoneInput({
				key,
				type: 'phone-input',
				label: 'job_seeker.' + fieldLabel,
				value: '',
				validation: {
					required,
				},
			});
		} else if (this.checkboxFields.includes(key)) {
			return new Checkbox({
				key,
				value: false,
				label: 'job_seeker.' + fieldLabel,
				config: {
					hideTopLabel: true,
				},
			});
		} else if (this.sliderCheckbox.includes(key)) {
			return new Checkbox({
				key,
				value: false,
				label: 'job_seeker.' + fieldLabel,
				config: {
					hideTopLabel: true,
					isSwitch: true,
					noSpacing: true,
					classes: 'text-capitalize',
				},
			});
		} else if (this.tagMenuFields.includes(key)) {
			return new Dropdown({
				key,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: 'dropdown',
				validation: {
					required,
				},
				config: {
					isTagMenu: true,
					canClearAll: true,
					can_accept_custom_values: true,
					submitNewValueOnInsert: true,
					customTagHint: 'others.press_enter_to_add',
					...config,
				},
			});
		} else if (this.textAreaFields.includes(key)) {
			return new TextArea({
				key,
				label: 'job_seeker.' + fieldLabel,
				validation: {
					required: true,
				},
				config: {
					customTagHint: 'others.press_enter_to_add',
					rows: 3,
				},
			});
		} else {
			return new TextBox({
				key,
				label: 'job_seeker.' + fieldLabel,
				value: '',
				type: fieldLabel === 'grade' ? 'number' : 'text',
				validation: {
					required,
					...validation,
				},
				config: {
					isReadOnly: false,
					...config,
				},
			});
		}
	}

	mapTranslationsPrefix(key: string): string {
		if (key === 'country' || key === 'current_country_of_residence' || key === 'nationality') {
			return 'countries';
		} else if (key === 'city' || key === 'current_city_of_residence') {
			return 'cities';
		} else if (key === 'university_or_school') {
			return 'universities';
		} else if (key === 'field_of_study') {
			return 'studyMajors';
		} else if (key === 'educational_qualification' || key === 'highest_education') {
			return 'educationalLevels';
		} else if (key === 'sector' || key === 'sector_experience') {
			return 'sectors';
		} else if (key === 'functionalAreas' || key === 'functional_area') {
			return 'functionalAreas';
		} else if (key === 'gender') {
			return 'genders';
		} else if (key === 'marital_status') {
			return 'maritalStatuses';
		} else if (key === 'visa_status') {
			return 'visaStatuses';
		} else if (key === 'experience_level') {
			return 'experienceLevels';
		} else if (key === 'current_job_type') {
			return 'jobTypes';
		} else if (key === 'driving_license') {
			return 'job_seeker.driving_license';
		}
		return '';
	}
}
