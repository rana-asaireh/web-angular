import { Injectable } from '@angular/core';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitSchema } from '@shared/models/job-submit.model';

@Injectable({
	providedIn: 'root',
})
export class JobSubmitV2Service {
	constructor() {}
	mz: JobSubmitSchema = {
		// language: () => {
		// },// default language
		mainSection: {
			title: 'Job Information',
			classes: 'col-12 col-lg-6 border-bottom',
			style: '',
			hasPermission: () => {},
			primaryFieldsGroups: [
				{
					title: '',
					classes: '',
					hasPermissionToShow: () => {},
					hasPermissionToEdit: () => {},
					primaryFields: [
						// extends dynamic inputs
						{
							hasVisibilityOption: true,
							hasPermissionToShow: () => {},
							hasPermissionToEdit: () => {},
							config: {
								hideTopLabel: false,
								classes: '',
							},
							key: 'job_templates', //should be typical to backend key
							label: 'man_power_plan.job_templates',
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							answer: [''],
						},
						{
							key: 'job_code',
							label: 'man_power_plan.job_code',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							hasPermissionToEdit: () => {},
							hasPermissionToShow: () => {},
							validations: {
								exists: true,
							},
						},
						{
							key: 'title',
							label: 'man_power_plan.job_title',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							hasPermissionToEdit: () => {},
							hasPermissionToShow: () => {},
							validations: {
								exists: true,
							},
						},
						{
							key: 'org_structure',
							label: 'man_power_plan.org_structure',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							hasPermissionToEdit: () => {},
							hasPermissionToShow: () => {},
							validations: {
								exists: true,
							},
						},
						{
							key: 'number_of_vacancies',
							label: 'man_power_plan.number_of_vacancies',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							hasPermissionToEdit: () => {},
							hasPermissionToShow: () => {},
							validations: {
								exists: true,
								isFloat: true,
								min: 1,
							},
						},
						{
							key: 'budgeted',
							label: 'man_power_plan.budgeted',
							type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
							hasPermissionToEdit: () => {},
							hasPermissionToShow: () => {},
							validations: {
								exists: true,
								isFloat: true,
							},
							config: {
								values: [
									{ value: true, label: '.yes' },
									{ value: false, label: '.no' },
								],
							},
						},
					],
					secondaryFields: [
						{
							hasPermission: () => {},
							showAs: 'input', // input , info
							isShown: false,
							showWhen: {
								affectingFieldKeyIs: 'org_structure', // affecting field key
								dependOn: 'specificFieldValue', // one of them
								affectingSettingsValueIs: '', //or
								affectingFieldValueInclude: [], // to handle all cases array.include,
							},
							title: '',
							values: () => {},
							fields: [
								{
									hasVisibilityOption: true,
									hasPermissionToShow: () => {},
									hasPermissionToEdit: () => {},
									config: {
										hideTopLabel: false,
										classes: '',
									},
									key: 'job_templates', //should be typical to backend key
									label: 'job_templates',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									answer: [''], // if not static will read from object method in service to support all inputs values,
								},
							], // extend DynamicInput with additional props
						},
					],
				},
				{
					title: 'man_power_plan.job_request_limitation_title',
					classes: '',
					hasPermissionToShow: () => {},
					hasPermissionToEdit: () => {},
					primaryFields: [
						// extends dynamic inputs
						{
							hasVisibilityOption: true,
							hasPermissionToShow: () => {},
							hasPermissionToEdit: () => {},
							key: 'isJobRequestLimited',
							label: 'man_power_plan.is_job_request_limited',
							value: false,
							type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
							config: {
								hideTopLabel: true,
								isSwitch: true,
								switchSize: 'sm',
							},
						},
					],
					secondaryFields: [
						{
							hasPermission: () => {},
							showAs: 'input', // input , info
							isShown: false,
							showWhen: {
								affectingFieldKeyIs: 'org_structure', // affecting field key
								dependOn: 'specificFieldValue', // one of them
								affectingSettingsValueIs: '', //or
								affectingFieldValueInclude: [], // to handle all cases array.include,
							},
							title: '',
							values: () => {},
							fields: [
								{
									hasVisibilityOption: true,
									hasPermissionToShow: () => {},
									hasPermissionToEdit: () => {},
									config: {
										hideTopLabel: false,
										classes: '',
									},
									key: 'job_templates', //should be typical to backend key
									label: 'job_templates',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									answer: [''], // if not static will read from object method in service to support all inputs values,
								},
							], // extend DynamicInput with additional props
						},
					],
				},
				{
					title: '',
					classes: '',
					hasPermissionToShow: () => {},
					hasPermissionToEdit: () => {},
					primaryFields: [
						// extends dynamic inputs
						{
							hasPermissionToShow: () => {},
							hasPermissionToEdit: () => {},
							key: 'job_type',
							label: 'man_power_plan.job_type',
							value: false,
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.JOB_TYPES,
							validations: {
								exists: true,
							},
						},
						{
							hasPermissionToShow: () => {},
							hasPermissionToEdit: () => {},
							key: 'start_date',
							label: 'man_power_plan.job_start_date',
							value: false,
							type: INPUT_BUILDER_TYPES.DATE,
							validations: {
								exists: true,
								// custom: {
								//     to: (control: AbstractControl) => {
								//         if (new Date(control.value) < new Date(this.form.get('jobExpiryDate')?.value)) {
								//             return {
								//                 lessThanExpiryDate: true,
								//             };
								//         }
								//         return null;
								//     },
								// },
							},
						},
						{
							hasPermissionToShow: () => {},
							hasPermissionToEdit: () => {},
							key: 'expiry_date',
							label: 'man_power_plan.job_expiry_date',
							value: false,
							type: INPUT_BUILDER_TYPES.DATE,
							validations: {
								exists: true,
								// custom: {
								//     to: (control: AbstractControl) => {
								//         if (new Date(control.value) < new Date(this.form.get('jobExpiryDate')?.value)) {
								//             return {
								//                 lessThanExpiryDate: true,
								//             };
								//         }
								//         return null;
								//     },
								// },
							},
							config: { defaultEmpty: true },
						},
						{
							hasPermissionToShow: () => {},
							hasPermissionToEdit: () => {},
							key: 'job_country',
							label: 'man_power_plan.country_of_the_job',
							value: false,
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
							validations: {
								exists: true,
								// custom: {
								//     to: (control: AbstractControl) => {
								//         if (new Date(control.value) < new Date(this.form.get('jobExpiryDate')?.value)) {
								//             return {
								//                 lessThanExpiryDate: true,
								//             };
								//         }
								//         return null;
								//     },
								// },
							},
						},
						{
							hasPermissionToShow: () => {},
							hasPermissionToEdit: () => {},
							key: 'job_city',
							label: 'man_power_plan.city_of_the_job',
							value: false,
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.CITIES,
							validations: {
								exists: true,
								// custom: {
								//     to: (control: AbstractControl) => {
								//         if (new Date(control.value) < new Date(this.form.get('jobExpiryDate')?.value)) {
								//             return {
								//                 lessThanExpiryDate: true,
								//             };
								//         }
								//         return null;
								//     },
								// },
							},
						},
					],
					secondaryFields: [
						{
							hasPermission: () => {},
							showAs: 'input', // input , info
							isShown: false,
							showWhen: {
								affectingFieldKeyIs: 'org_structure', // affecting field key
								dependOn: 'specificFieldValue', // one of them
								affectingSettingsValueIs: '', //or
								affectingFieldValueInclude: [], // to handle all cases array.include,
							},
							title: '',
							values: () => {},
							fields: [
								{
									hasVisibilityOption: true,
									hasPermissionToShow: () => {},
									hasPermissionToEdit: () => {},
									config: {
										hideTopLabel: false,
										classes: '',
									},
									key: 'job_templates', //should be typical to backend key
									label: 'job_templates',
									type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
									answer: [''], // if not static will read from object method in service to support all inputs values,
								},
							], // extend DynamicInput with additional props
						},
					],
				},
			],
		},
	};
}
