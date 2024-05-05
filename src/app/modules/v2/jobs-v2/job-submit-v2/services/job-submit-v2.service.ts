import { Injectable } from '@angular/core';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JobSubmitField, JobSubmitSchema } from '@shared/models/job-submit.model';
import { HttpClient } from '@angular/common/http';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class JobSubmitV2Service {
	currentLang!: string;
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}
	mz: JobSubmitSchema = {
		// language: () => {
		// },// default language
		mainSection: [
			{
				title: 'Job Information',
				classes: 'col-12 col-lg-6 border-bottom',
				style: '',
				hasPermission: () => {},
				cardType: 'single',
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
									classes: 'col-lg-4 col-xxl-3',
								},
								key: 'job_templates', //should be typical to backend key
								label: 'man_power_plan.job_templates',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								dropdownListApiKey: apiPaths.admin.jobTemplates.get,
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
								config: {
									classes: 'col-lg-4 col-xxl-3',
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
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								key: 'org_structure',
								label: 'man_power_plan.org_structure',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								hasPermissionToEdit: () => {},
								hasPermissionToShow: () => {},
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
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
								config: {
									classes: 'col-lg-4 col-xxl-3',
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

									classes: 'col-lg-4 col-xxl-3',
								},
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
								config: {
									classes: 'col-lg-4 col-xxl-3',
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
								config: {
									classes: 'col-lg-4 col-xxl-3',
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
								},
								config: { defaultEmpty: true, classes: 'col-lg-4 col-xxl-3' },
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
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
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
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'questionnaire',
								label: 'man_power_plan.job_question_groups',
								value: false,
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.JOB_QUESTIONS_GROUPS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'sector',
								label: 'man_power_plan.sector',
								value: false,
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SECTORS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'functional_area',
								label: 'man_power_plan.functional_area',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SECTORS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'minimum_education',
								label: 'man_power_plan.minimum_education',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'experience_level',
								label: 'man_power_plan.experience_level',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVEL,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'salary_currency',
								label: 'man_power_plan.salary_currency',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'joining_date',
								label: 'man_power_plan.joining_date',
								type: INPUT_BUILDER_TYPES.DATE,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'skills',
								label: 'man_power_plan.skills',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SKILLS,
								config: {
									multiple: true,
									isSearchable: true,
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'languages_known',
								label: 'man_power_plan.languages_known',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.LANGUAGES,
								config: {
									multiple: true,
									isSearchable: true,
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'visa_status',
								label: 'man_power_plan.visa_status',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.VISA_STATUS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'nationalities',
								label: 'man_power_plan.nationalities',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.NATIONALITIES,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'marital_status',
								label: 'man_power_plan.marital_status',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'driving_license',
								label: 'man_power_plan.driving_license',
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								config: {
									placeHolder: 'man_power_plan.i_have_driving_license',

									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'contract_type',
								label: 'man_power_plan.contract_type',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CONTRACT_TYPES,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
						],
					},
				],
			},
			{
				hasPermission: () => {},
				cardType: 'multiple',
				classes: 'col-lg-6',
				primaryFieldsGroups: [
					{
						title: 'man_power_plan.visible_to_jobseeker',
						classes: '',
						hasPermissionToShow: () => {},
						hasPermissionToEdit: () => {},
						primaryFields: [
							// extends dynamic inputs
							{
								hasVisibilityOption: true,
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'visible_to_jobseeker',
								label: 'man_power_plan.visible_to_jobseeker',
								value: false,
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								config: {
									hideTopLabel: true,
									values: [
										{ value: true, label: '.yes' },
										{ value: false, label: '.no' },
									],
								},
								validations: {
									exists: true,
								},
							},
						],
					},
					{
						title: 'man_power_plan.internalHiring',
						classes: '',
						hasPermissionToShow: () => {},
						hasPermissionToEdit: () => {},
						primaryFields: [
							// extends dynamic inputs
							{
								hasVisibilityOption: true,
								hasPermissionToShow: () => {},
								hasPermissionToEdit: () => {},
								key: 'internalHiring',
								label: 'man_power_plan.internalHiring',
								value: false,
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								config: {
									hideTopLabel: true,
									values: [
										{
											value: 'yes',
											label: 'yes',
										},
										{
											value: 'no',
											label: 'no',
										},
										{
											value: 'both',
											label: 'both',
										},
									],
								},
								validations: {
									exists: true,
								},
							},
						],
					},
				],
			},
			{
				cardType: 'single',
				hasPermission: false,
				primaryFieldsGroups: [
					{
						title: '',
						hasPermissionToShow: undefined,
						hasPermissionToEdit: undefined,
						primaryFields: [
							{
								key: 'stages',
								label: 'man_power_plan.stages',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-12',
								},
							},
							{
								key: 'stages',
								label: 'man_power_plan.stages',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-12',
								},
							},
						],
					},
				],
			},
		],
	};
	utils = {
		loadDropdownValues: ({
			apiKey,
		}: {
			apiKey: string;
			input: JobSubmitField;
		}): Observable<(PaginatedResponse & { docs: unknown[] }) | ElasticResponse> => {
			return this.http.get<(PaginatedResponse & { docs: unknown[] }) | ElasticResponse>(apiKey);
		},
	};
}
