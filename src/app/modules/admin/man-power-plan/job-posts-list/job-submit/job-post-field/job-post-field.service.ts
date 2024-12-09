import { Injectable } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { JobPostField } from '@shared/models/job-post.model';

@Injectable({
	providedIn: 'root',
})
export class JobPostFieldService {
	public textFields = [];
	public numberFields = [
		'numberOfVacancies',
		'expectedMonthlySalaryFrom',
		'expectedMonthlySalaryTo',
		'yearsOfExperienceFrom',
		'yearsOfExperienceTo',
	];
	public datePickerFields = [
		'jobStartDate',
		'jobExpiryDate',
		'joiningDate',
		'jobRequestStartDate',
		'jobRequestEndDate',
	];
	public dropdownFields = [
		'jobType',
		'contractPeriod',
		'countryOfTheJob',
		'cityOfTheJob',
		'sector',
		'functionalArea',
		'minimumEducation',
		'experienceLevel',
		'country',
		'gender',
		'maritalStatus',
		'nationalities',
		'assessmentTestForCandidates',
		'jobQuestionsGroups',
		'salaryCurrency',
		'contract_type',
		'skills',
		'languagesKnown',
		'inviews_jobs',
	];
	public tagsFields = ['skills', 'languagesKnown', 'visaStatus'];
	public checkboxFields: string[] = [
		'immediately',
		'drivingLicense',
		'criteriaApplicantLocation',
		'criteriaAge',
		'criteriaApplicantCity',
		'criteriaYearOfExperience',
		'criteriaApplicantNationality',
		'criteriaExperienceLevel',
		'criteriaGender',
		'criteriaLanguage',
		'criteriaAgeGroup',
		'criteriaEducationLevel',
		'criteriaJobseekerRegistrationForm',
		'criteriaSector',
		'criteriaFunctionArea',
		'publishingDate',
	];
	// TODO: make sure they render correctly after getting Ihab
	public radioButtons: string[] = ['internalHiring', 'assessmentTestForCandidatesFlag', 'visibleToJobseeker'];

	generateInputFieldSchema(field: JobPostField): InputBase {
		if (field.key) {
			if (this.datePickerFields.includes(field.key)) {
				return new Datepicker({
					key: field.key,
					validation: field.validation,
					label: 'man_power_plan.' + (field.label || field.key),
					config: {
						hideTopLabel: !field.label || field.visibilityField,
						...field.configs,
					},
					value: field.value || '',
					placeholder: field.placeHolder ? 'man_power_plan.' + field.placeHolder : '',
				});
			} else if (this.dropdownFields.includes(field.key)) {
				return new Dropdown({
					key: field.key,
					validation: field.validation,
					label: 'man_power_plan.' + (field.label || field.key),
					value: field.value || '',
					config: {
						hideTopLabel: !field.label || field.visibilityField,
						...field.configs,
						isSearchable: true,
					},
					placeholder: field.placeHolder ? 'man_power_plan.' + field.placeHolder : '',
					options: field.options,
				});
			} else if (this.tagsFields.includes(field.key)) {
				return new Dropdown({
					key: field.key,
					validation: field.validation,
					label: 'man_power_plan.' + (field.label || field.key),
					value: field.value || '',
					config: {
						hideTopLabel: !field.label || field.visibilityField,
						...field.configs,
						isSearchable: true,
					},
					placeholder: field.placeHolder ? 'man_power_plan.' + field.placeHolder : '',
					options: field.options,
				});
			} else if (this.checkboxFields.includes(field.key)) {
				return new Checkbox({
					key: field.key,
					validation: field.validation,
					label: 'man_power_plan.' + (field.label || field.key),
					value: field.value || false,
					placeholder: field.placeHolder ? 'man_power_plan.' + field.placeHolder : '',
					config: {
						hideTopLabel: !field.label || field.visibilityField,
						...field.configs,
					},
				});
			} else if (this.radioButtons.includes(field.key)) {
				return new Radio({
					key: field.key,
					validation: field.validation,
					label: 'man_power_plan.',
					value: field.value || false,
					config: {
						hideTopLabel: true,
						values: field.values,
					},
				});
			} else if (this.numberFields.includes(field.key)) {
				return new TextBox({
					key: field.key,
					validation: field.validation,
					label: 'man_power_plan.' + (field.label || field.key),
					value: field.value || '',
					type: 'number',
					config: {
						hideTopLabel: !field.label || field.visibilityField,
						...field.configs,
					},
					placeholder: field.placeHolder ? 'man_power_plan.' + field.placeHolder : '',
				});
			} else {
				return new TextBox({
					key: field.key,
					validation: field.validation,
					label: 'man_power_plan.' + (field.label || field.key),
					value: field.value || '',
					config: {
						hideTopLabel: !field.label || field.visibilityField,
						...field.configs,
					},
					placeholder: field.placeHolder ? 'man_power_plan.' + field.placeHolder : '',
				});
			}
		}
		return new TextBox();
	}
}
