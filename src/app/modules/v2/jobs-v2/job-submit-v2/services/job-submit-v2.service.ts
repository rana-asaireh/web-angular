import { Injectable } from '@angular/core';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import {
	CheckIfFieldIsShownType,
	JobSubmitField,
	JobSubmitPrimarySection,
	JobSubmitSchema,
	JobSubmitUtils,
	PrimaryFieldsGroups,
	SECTION_KEYS,
} from '@shared/models/job-submit.model';
import { HttpClient } from '@angular/common/http';
import { PaginatedResponse } from '@shared/models/paginated.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { REQUISITION_TYPES } from '@shared/constants/jobs';
import { map } from 'rxjs/operators';
import { SalaryRangeUnit, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { Level } from '@shared/models/org-structure';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { FormControl, FormGroup } from '@angular/forms';

@Injectable({
	providedIn: 'root',
})
export class JobSubmitV2Service {
	currentLang!: string;
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}
	orgStructureList?: any;
	hiringManagerList?: Option[];
	recruiterList?: Option[];
	selectedOrgStructure?: any;
	orgStructureLevels?: Level[];
	editorConfig = {
		allowedContent: true,
		removeButtons: 'Subscript,Superscript,Source,About,SimpleImageUpload',
		autoGrow_minHeight: 250,
		autoGrow_maxHeight: 800,
		extraPlugins: ['pagebreak', 'bidi', 'font', 'justify', 'simpleImageUpload', 'autogrow'],
	};
	jobRequirements = new FormControl();
	JobDescription = new FormControl();
	isFullDetails = false;
	mz: JobSubmitSchema = {
		// language: () => {
		// },// default language
		mainSection: [
			{
				title: 'Job Information',
				classes: 'col-12',
				style: '',
				hasPermission: () => {},
				primaryFieldsGroups: [
					{
						title: '',
						classes: '',
						hasPermissionToEdit: () => {},
						primaryFields: [
							// extends dynamic inputs
							{
								hasVisibilityOption: true,
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								config: {
									hideTopLabel: false,
									classes: 'col-lg-4 col-xxl-3',
								},
								key: 'job_templates', //should be typical to backend key
								label: 'man_power_plan.job_templates',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								dropdownListApiKey: { apiKey: apiPaths.admin.jobTemplates.get },
								answer: [''],
							},
							{
								key: 'job_code',
								label: 'man_power_plan.job_code',
								type: INPUT_BUILDER_TYPES.TEXT_INPUT,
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
								dropdownChangedKey: 'orgStructure',
								dropdownListApiKey: {
									apiKey: apiPaths.admin.orgStructure.currentUser,
									storeResponseInLocalKey: 'orgStructureList',
								},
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
						hasPermissionToEdit: () => {},
						primaryFields: [
							// extends dynamic inputs
							{
								hasVisibilityOption: true,
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'isJobRequestLimited',
								label: 'man_power_plan.is_job_request_limited',
								value: false,
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								config: {
									hideTopLabel: true,
									isSwitch: true,
									switchSize: 'sm',
									classes: 'col-12',
								},
							},
							{
								hasVisibilityOption: true,
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'jobRequestStartDate',
								label: 'man_power_plan.from',
								value: false,
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'isJobRequestLimited',
									affectingFieldValueInclude: ['true'],
								},
								type: INPUT_BUILDER_TYPES.DATE,
								config: {
									classes: 'col-lg-3',
								},
							},
							{
								hasVisibilityOption: true,
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'jobRequestEndDate',
								label: 'man_power_plan.to',
								value: false,
								type: INPUT_BUILDER_TYPES.DATE,
								config: {
									classes: 'col-lg-3',
								},
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'isJobRequestLimited',
									affectingFieldValueInclude: ['true'],
								},
							},
						],
					},
					{
						title: 'man_power_plan.org_structure',
						classes: '',
						key: SECTION_KEYS.ORG_STRUCTURE,
						hasPermissionToShow: 'isFullDetails',
						hasPermissionToEdit: () => {},

						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
						primaryFields: [],
					},
					{
						title: 'man_power_plan.salary_scale_structure',
						classes: '',
						hasPermissionToShow: 'isFullDetails',
						hasPermissionToEdit: () => {},
						dynamicFieldsApi: { apiKey: apiPaths.admin.offerSettings.salaryScaleLevels },
						primaryFields: [],
					},
					{
						title: 'man_power_plan.hiring_managers_v2',
						key: SECTION_KEYS.HIRING_MANAGERS,
						classes: '',
						hasPermissionToShow: 'isFullDetails',
						hasPermissionToEdit: () => {},
						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
						primaryFields: [],
					},
					{
						title: 'man_power_plan.recruiters_v2',
						classes: '',
						key: SECTION_KEYS.RECRUITERS,
						hasPermissionToShow: 'isFullDetails',
						hasPermissionToEdit: () => {},
						primaryFields: [],
						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
					},
					{
						title: '',
						classes: '',
						hasPermissionToShow: 'isFullDetails',
						hasPermissionToEdit: () => {},
						primaryFields: [
							// extends dynamic inputs
							{
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'questionnaire',
								label: 'man_power_plan.job_question_groups',

								value: false,
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								dropdownListApiKey: { apiKey: apiPaths.admin.jobQuestions.getAll },
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'functional_area',
								label: 'man_power_plan.functional_area',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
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
								key: 'years)of_experience',
								label: '',
								type: 'custom',
								config: {
									classes: 'd-flex align-items-end col-lg-4 col-xxl-3',
								},
								children: [
									{
										key: 'years_of_experience_from',
										label: 'man_power_plan.years_of_experience',
										placeholder: 'man_power_plan.from',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										config: {
											classes: ' col-lg-6',
										},
										validations: {
											isFloat: true,
											min: 0,
										},
									},
									{
										key: 'years_of_experience_to',
										label: ' ',
										placeholder: 'man_power_plan.to',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										config: {
											classes: 'col-lg-6',
										},
										validations: {
											isFloat: true,
											min: 1,
										},
									},
								],
							},
							{
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'experience_level',
								label: 'man_power_plan.experience_level',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVELS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								key: 'monthly_salary_range',
								label: 'man_power_plan.monthly_salary_range',
								type: 'custom',
								config: {
									classes: 'd-flex align-items-end col-lg-4 col-xxl-3 ',
								},
								children: [
									{
										key: 'monthly_salary_range_from',
										label: 'man_power_plan.monthly_salary_range',
										placeholder: 'man_power_plan.from',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										validations: {
											min: 1,
											isFloat: true,
										},
										config: {
											classes: 'col-lg-6',
										},
									},
									{
										key: 'monthly_salary_range_to',
										label: 'man_power_plan.salary_range_to',
										placeholder: 'man_power_plan.to',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										validations: {
											min: 1,
											isFloat: true,
										},
										config: {
											classes: 'col-lg-6',
											hideTopLabel: true,
										},
									},
								],
							},
							{
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'joining_date',
								children: [
									{
										key: 'joining_date',
										label: 'man_power_plan.joining_date',
										type: INPUT_BUILDER_TYPES.DATE,
										config: {
											classes: 'col-lg-6',
										},
										showWhen: {
											dependOn: 'specificFieldValue',
											affectingFieldKeyIs: 'immediately',
											affectingFieldValueInclude: ['', 'false'],
										},
									},
									{
										key: 'immediately',
										label: 'man_power_plan.immediately',
										type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
										config: {
											hideTopLabel: true,
											classes: 'col-lg-6',
										},
									},
								],

								label: 'man_power_plan.joining_date',
								type: 'custom',
								config: {
									classes: 'd-flex align-items-center col-lg-6',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'skills',
								label: 'man_power_plan.skills',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SKILLS,
								config: {
									multiple: true,
									isSearchable: true,
									classes: 'col-lg-6',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'languages_known',
								label: 'man_power_plan.languages_known',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.LANGUAGES,
								config: {
									multiple: true,
									isSearchable: true,
									classes: 'col-lg-6',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'visa_status',
								label: 'man_power_plan.visa_status',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.VISA_STATUSES,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'country_of_residence',
								label: 'man_power_plan.country_of_residence',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'gender',
								label: 'man_power_plan.gender',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.GENDERS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								key: 'marital_status',
								label: 'man_power_plan.marital_status',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUSES,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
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
								hasPermissionToShow: 'isFullDetails',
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
				classes: 'col-lg-6',
				hasPermissionToShow: 'isFullDetails',
				primaryFieldsGroups: [
					{
						title: 'man_power_plan.visible_to_jobseeker',
						classes: '',
						hasPermissionToEdit: () => {},
						primaryFields: [
							// extends dynamic inputs
							{
								hasVisibilityOption: true,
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
				],
			},
			{
				hasPermission: () => {},
				classes: 'col-lg-6',
				hasPermissionToShow: 'isFullDetails',
				primaryFieldsGroups: [
					{
						title: 'man_power_plan.internalHiring',
						classes: '',
						hasPermissionToEdit: () => {},
						primaryFields: [
							// extends dynamic inputs
							{
								hasVisibilityOption: true,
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
				hasPermission: false,
				hasPermissionToShow: 'isFullDetails',
				title: 'man_power_plan.application_stages',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						title: '',
						hasPermissionToShow: undefined,
						hasPermissionToEdit: undefined,
						primaryFields: [
							{
								key: 'stage_template',
								label: 'man_power_plan.stage_template',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								dropdownListApiKey: { apiKey: apiPaths.admin.stagesBuilder.templates.list },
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
								label: 'man_power_plan.select_the_stages_you_want_to_use',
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
			{
				hasPermission: false,
				title: 'settings.sorting_criteria.sorting_criteria',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						title: '',
						hasPermissionToShow: undefined,
						hasPermissionToEdit: undefined,
						primaryFields: [
							{
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								key: 'similar_job_titles',
								label: 'settings.sorting_criteria.similar_job_titles',
								placeholder: 'others.select',
								options: [],
								config: {
									canClearAll: false,
									isSearchable: true,
									multiple: true,
									addTag: true,
									classes: 'col-lg-6',
								},
							},
							{
								key: 'similar_majors',
								label: 'settings.sorting_criteria.similar_majors',
								placeholder: 'others.select',
								options: [],
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								config: {
									canClearAll: false,
									isSearchable: true,
									multiple: true,
									addTag: true,
									classes: 'col-lg-6',
								},
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'inviews.choose_target_profile',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						title: '',
						hasPermissionToShow: undefined,
						hasPermissionToEdit: undefined,
						primaryFields: [
							{
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								key: `inviews_target_profile${'stage._id'}`,
								label: ' stage.translations?.[this.language].name || stage.name',
								answer: [],
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								options: [],
								config: {
									classes: 'col-lg-6',
								},
							},
							{
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								key: `inviews_language${'stage._id'}`,
								answer: [],
								label: 'inviews.interview_language',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								options: [],
								config: {
									classes: 'col-lg-6',
								},
								validations: {
									exists: true || '!!this.form?.value?.[`inviews_target_profile${stage._id}`]',
								},
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'man_power_plan.additional_information',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-lg-6',
				primaryFieldsGroups: [
					{
						title: '',
						hasPermissionToShow: undefined,
						hasPermissionToEdit: undefined,
						primaryFields: [
							{
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								key: 'jobseeker_registration_form',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								label: 'man_power_plan.targeted_jobseeker_registration_forms',
								placeholder: 'others.select',
								options: [],
								config: {
									isSearchable: true,
									multiple: true,
									classes: 'col-12',
								},
							},
							{
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								key: 'age_group',
								placeholder: '',
								label: 'man_power_plan.age_group',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.AGE_GROUPS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								validations: {
									exists: false,
								},
								config: {
									classes: 'col-12',
								},
								options: [],
							},
							{
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								key: 'certificates',
								placeholder: '',
								label: 'settings.dropdown_values.certificates',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CERTIFICATES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								validations: {
									exists: false,
								},
								config: {
									multiple: true,
									classes: 'col-12',
								},
								options: [],
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'man_power_plan.requisition_type',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-lg-6',
				primaryFieldsGroups: [
					{
						title: '',
						hasPermissionToShow: undefined,
						hasPermissionToEdit: undefined,
						primaryFields: [
							{
								hasPermissionToEdit: undefined,
								hasPermissionToShow: undefined,
								key: 'requisition_type',
								placeholder: '',
								label: 'settings.dropdown_values.certificates',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								validations: {
									exists: false,
								},
								config: {
									hideTopLabel: true,
									values: Object.values(REQUISITION_TYPES).map((requisitionType: string) => {
										return {
											value: requisitionType,
											label: requisitionType,
										};
									}),
								},
								answer: [`${REQUISITION_TYPES.NEW_VACANCY}`],
								options: [],
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'man_power_plan.job_description',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',
						hasPermissionToEdit: undefined,
						hasPermissionToShow: undefined,
						title: '',
						primaryFields: [
							{
								label: '',
								key: 'job_description',
								hasPermissionToShow: undefined,
								hasPermissionToEdit: undefined,
								type: 'editor',
								dropdownChangedKey: 'jobDescriptionChanged',
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'man_power_plan.job_requirements',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',
						hasPermissionToEdit: undefined,
						hasPermissionToShow: undefined,
						title: '',
						primaryFields: [
							{
								label: '',
								key: 'job_requirements',
								hasPermissionToShow: undefined,
								hasPermissionToEdit: undefined,
								type: 'editor',
								dropdownChangedKey: 'jobRequirementsChanged',
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'man_power_plan.benefits',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',
						hasPermissionToEdit: undefined,
						hasPermissionToShow: undefined,
						title: '',
						primaryFields: [
							{
								label: '',
								key: 'job_requirements',
								hasPermissionToShow: undefined,
								hasPermissionToEdit: undefined,
								type: 'benefits',
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'man_power_plan.extra_fields',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						title: '',
						hasPermissionToShow: undefined,
						hasPermissionToEdit: undefined,
						dynamicFieldsApi: { apiKey: apiPaths.admin.jobExtraFields.getAll, params: { limit: '100' } },
						primaryFields: [],
					},
				],
			},
		],
	};
	utils: JobSubmitUtils = {
		loadDropdownListOptions: ({ apiKey, params, storeResponseInLocalKey }): Observable<unknown> => {
			return this.http
				.get<(PaginatedResponse & { docs: unknown[] }) | ElasticResponse>(apiKey, { params })
				.pipe(
					map(data => {
						if ('docs' in data && data?.docs?.length) {
							if (storeResponseInLocalKey) {
								this[storeResponseInLocalKey] = data?.docs;
							}
							return this.formatDynamicInputOptions({ list: data.docs });
						}
						return [];
					}),
				);
		},

		loadFieldsDynamically: ({ apiKey }): Observable<unknown> => {
			return this.http.get<any>(apiKey).pipe(
				map(data => {
					const formattedPayload: JobSubmitField[] = [];
					if (data?.docs?.length) {
						return data.docs.map((item: DynamicInput) => {
							return {
								...item,
								fieldClasses: 'd-block p-3 border h-100',
								config: {
									classes: 'col-lg-3',
								},
							};
						});
					}
					if (Array.isArray(data)) {
						data?.forEach((scaleLevel: SalaryScaleLevel) => {
							const schema: JobSubmitField = {
								key: scaleLevel.name,
								hasPermissionToShow: 'isFullDetails',
								hasPermissionToEdit: () => {},
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								label: scaleLevel.name,
								options: [],
								config: {
									classes: 'col-lg-3 ',
								},
							};
							scaleLevel.units.forEach((unit: SalaryRangeUnit, index: number) => {
								unit.name = unit.translations?.[this.currentLang]?.name;
								schema.options?.push({
									_id: `${unit._id || index}`,
									option: unit.name,
								});
							});

							formattedPayload.push(schema);
						});
					}
					return formattedPayload;
				}),
			);
		},
		checkIfFieldIsShown: ({ showWhenObject, websiteSettings, form }): boolean => {
			return (
				!showWhenObject ||
				(showWhenObject && this.checkSpecificFieldValueCase({ showWhenObject, websiteSettings, form })) ||
				this.checkAnyFieldValueCase({ showWhenObject, websiteSettings, form }) ||
				this.checkSettingsValueCase({ showWhenObject, websiteSettings, form })
			);
		},
		dropDownChanged: {
			orgStructure: ({ $event }) => {
				console.log($event);
				this.selectedOrgStructure = this.orgStructureList.find((orgs: any) => {
					return orgs.id === $event?.event?.id;
				});
				this.orgStructureLevels = this.selectedOrgStructure?.levels;
				this.loadOrgDependantSectionFields({
					sectionKey: SECTION_KEYS.ORG_STRUCTURE,
					onlyFirstFieldIsRequired: true,
					prefix: 'org_structure',
				});

				if (!this.hiringManagerList?.length) {
					this.utils
						.loadDropdownListOptions({
							apiKey: `${apiPaths.admin.users.find}?role_key=${FIXED_ROLES_KEYS.HIRING_MANAGER}`,
							params: { status: 'active' },
						})
						.subscribe((hiringMangers: Option[]) => {
							this.hiringManagerList = hiringMangers;
							this.loadOrgDependantSectionFields({
								sectionKey: SECTION_KEYS.HIRING_MANAGERS,
								options: hiringMangers,
								prefix: 'hiring_manager',
							});
						});
				} else {
					this.loadOrgDependantSectionFields({
						sectionKey: SECTION_KEYS.HIRING_MANAGERS,
						options: this.hiringManagerList,
						prefix: 'hiring_manager',
					});
				}

				if (!this.recruiterList?.length) {
					this.utils
						.loadDropdownListOptions({
							apiKey: `${apiPaths.admin.users.find}?role_key=${FIXED_ROLES_KEYS.RECRUITER}`,
							params: { status: 'active' },
						})
						.subscribe((recruiters: Option[]) => {
							this.recruiterList = recruiters;
							this.loadOrgDependantSectionFields({
								sectionKey: SECTION_KEYS.RECRUITERS,
								options: recruiters,
								prefix: 'recruiter',
							});
						});
				} else {
					this.loadOrgDependantSectionFields({
						sectionKey: SECTION_KEYS.RECRUITERS,
						options: this.recruiterList,
						prefix: 'recruiter',
					});
				}
			},
			orgStructureUnit: ({ $event, form }: { $event: any; form: FormGroup }) => {
				console.log($event?.input);
				const index = this.orgStructureLevels?.findIndex(orgLevel => {
					console.log(orgLevel);
					return orgLevel.name === $event?.input?.label;
				});
				console.log(index);
				if (
					index !== undefined &&
					this.orgStructureLevels &&
					index >= 0 &&
					index < this.orgStructureLevels?.length &&
					this.orgStructureLevels?.[index + 1]
				) {
					console.log(form.controls?.['org_structure_' + this.orgStructureLevels[index + 1].name]);
					console.log('org_structure_' + this.orgStructureLevels[index + 1]);
					form.controls?.['org_structure_' + this.orgStructureLevels[index + 1]]?.disable();
				}
			},
			jobRequirementsChanged: ({ $event }: { $event: string }) => {
				console.log($event);
				this.jobRequirements.setValue($event);
			},
			jobDescriptionChanged: ({ $event }: { $event: string }) => {
				console.log($event);
				this.JobDescription.setValue($event);
			},
		},
		hasPermissionHandler: {
			isFullDetails: (): boolean => {
				return this.isFullDetails;
			},
		},
		actionHandler: {
			ShowFullDetails: () => {
				this.isFullDetails = true;
			},
		},
	};

	checkSpecificFieldValueCase({ showWhenObject, form }: CheckIfFieldIsShownType): boolean {
		return !!(
			showWhenObject?.dependOn === 'specificFieldValue' &&
			showWhenObject.affectingFieldKeyIs &&
			showWhenObject.affectingFieldValueInclude?.includes(`${form.value?.[showWhenObject.affectingFieldKeyIs]}`)
		);
	}

	checkAnyFieldValueCase({ showWhenObject, form }: CheckIfFieldIsShownType): boolean {
		return !!(
			showWhenObject?.dependOn === 'anyFieldValue' &&
			showWhenObject.affectingFieldKeyIs &&
			form.value?.[showWhenObject.affectingFieldKeyIs]
		);
	}
	checkSettingsValueCase({ showWhenObject, websiteSettings }: CheckIfFieldIsShownType): boolean {
		return !!(
			showWhenObject?.dependOn === 'settings' &&
			showWhenObject.affectingFieldKeyIs &&
			showWhenObject.affectingSettingsValueIs === websiteSettings?.[showWhenObject.affectingFieldKeyIs]
		);
	}

	loadOrgDependantSectionFields({
		sectionKey,
		options,
		onlyFirstFieldIsRequired,
		prefix,
	}: {
		sectionKey: string;
		options?: Option[];
		onlyFirstFieldIsRequired?: boolean;
		prefix: string;
	}): void {
		this.mz.mainSection.forEach((section: JobSubmitPrimarySection) => {
			section.primaryFieldsGroups.forEach((fieldGroup: PrimaryFieldsGroups) => {
				if (fieldGroup.key === sectionKey) {
					fieldGroup.primaryFields = [];
					this.selectedOrgStructure?.levels?.forEach((level: Level, index: number) => {
						fieldGroup.primaryFields.push({
							key: `${prefix}_${level.name}`,
							label: level.name,
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							options: options || this.formatDynamicInputOptions({ list: level.units }),
							config: {
								classes: 'col-lg-3',
								isDisabled: !onlyFirstFieldIsRequired,
							},
							validations: {
								exists: onlyFirstFieldIsRequired && index === 0,
							},
							hasPermissionToShow: undefined,
							hasPermissionToEdit: undefined,
							dropdownChangedKey: 'orgStructureUnit',
						});
					});
				}
			});
		});
	}

	formatDynamicInputOptions({ list }: { list: any }): any[] {
		return list?.map((docItem: any, index: number) => {
			return {
				_id: `${docItem.id || docItem._id || index}`,
				option:
					docItem?.tranlsations?.[this.currentLang]?.name ||
					docItem?.full_name ||
					docItem?.title ||
					docItem?.name,
			};
		});
	}
}
