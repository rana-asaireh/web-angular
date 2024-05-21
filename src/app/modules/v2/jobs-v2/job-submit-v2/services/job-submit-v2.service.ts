import { Injectable } from '@angular/core';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import {
	CheckIfFieldIsShownType,
	JobSubmitField,
	JobSubmitPrimarySection,
	JobSubmitSchema,
	JobSubmitUtils,
	ORG_STRUCTURE_PREFIX,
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
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { Level } from '@shared/models/org-structure';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { FormControl, FormGroup } from '@angular/forms';
import { JobTemplate } from '@shared/models/job-template.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { isNotNullable } from '@shared/utilities/object';
import { StagesList } from '@shared/models/stages.model';
import { generateDateObject } from '@shared/utilities/dates';
import { JOB_SUGGESTION_ACTION } from '@shared/constants/general';
import { ActivatedRoute } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FieldsTranslations, JobPostGETModel } from '@shared/models/job-post.model';
import { SelectedInviewsData } from '@shared/models/inviews.model';
@Injectable({
	providedIn: 'root',
})
export class JobSubmitV2Service {
	websiteSettings!: WebsiteSettings;
	currentLang!: string;
	canEditHiringManagers = false;
	canEditApprovers = false;
	canEditRecruiters = false;
	canEditJobRequestTimeFrame = false;
	suggestedJob = JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION;
	isCreate = false;
	isEditOnBudgetedVacancies = false;
	isCopy = false;
	numberOfApplications = 0;
	isHiringManagerComment?: boolean;
	hideSaveButton = false;
	isPublish = false;
	canEditOnPublish = true;
	jobPost!: JobPostGETModel;
	selectedLanguage = '';
	currentUserLanguage = '';
	defaultLanguage = '';
	translations: FieldsTranslations = {};
	isDisabled = false;
	JOB_SUGGESTION_ACTION = JOB_SUGGESTION_ACTION;
	// This will store the number of in progress uploads (for extra fields)
	inProgressFileUploads = 0;
	isLoading = false;
	selectedInviewsData: SelectedInviewsData = { country: '', city: '', sector: '' };
	isInviewsExpired = false;
	isInviewsSuspended = false;
	isInviewsInActive = false;
	extraFieldsLimit = 100;
	visibilityFormStatusType?: string;
	visibilityFormStatus: { [key: string]: boolean } = {};
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isFullDetails = false;
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}
	initPermissions(): void {
		const isSuperAdminOrIsSiteEmployer =
			this.currentUserService.isSuperAdmin() || this.currentUserService.isSiteEmployer();
		this.canEditHiringManagers =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_HIRING_MANAGERS);
		this.canEditApprovers =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_APPROVERS);
		this.canEditRecruiters =
			isSuperAdminOrIsSiteEmployer ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CHANGE_RECRUITERS);
		this.canEditJobRequestTimeFrame = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_REQUEST_LIMIT_UPDATE);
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

						primaryFields: [
							// extends dynamic inputs
							{
								hasPermissionToShow: 'isFullDetails',

								config: {
									hideTopLabel: false,
									classes: 'col-lg-4 col-xxl-3',
								},
								key: 'job_templates', //should be typical to backend key
								label: 'man_power_plan.job_templates',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								dropdownListApiKey: { apiKey: apiPaths.admin.jobTemplates.get },
								answer: [''],
								actionChangedKey: 'jobTemplateChanged',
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
								actionChangedKey: 'orgStructure',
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
									translationsPrefix: 'man_power_plan',
									values: [
										{ value: true, label: 'yes' },
										{ value: false, label: 'no' },
									],

									classes: 'col-lg-4 col-xxl-3',
								},
							},
						],
					},
					{
						title: 'man_power_plan.job_request_limitation_title',
						classes: '',
						hasPermissionToShow: 'jobRequestLimitation',

						primaryFields: [
							// extends dynamic inputs
							{
								hasPermissionToShow: 'isFullDetails',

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
								hasPermissionToShow: 'isFullDetails',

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
								hasPermissionToShow: 'isFullDetails',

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

						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
						primaryFields: [],
					},
					{
						title: 'man_power_plan.salary_scale_structure',
						classes: '',
						hasPermissionToShow: 'salaryScaleLevels',

						dynamicFieldsApi: { apiKey: apiPaths.admin.offerSettings.salaryScaleLevels },
						primaryFields: [],
					},
					{
						title: 'man_power_plan.hiring_managers_v2',
						key: SECTION_KEYS.HIRING_MANAGERS,
						classes: '',
						hasPermissionToShow: 'isFullDetails',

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

						primaryFields: [
							// extends dynamic inputs
							{
								hasPermissionToShow: 'isFullDetails',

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

								key: 'sector',
								label: 'man_power_plan.sector',
								value: false,
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SECTORS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',

								key: 'functional_area',
								label: 'man_power_plan.functional_area',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
							{
								key: 'minimum_education',
								label: 'man_power_plan.minimum_education',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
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
										hasVisibilityOption: true,
									},
								],
							},
							{
								hasPermissionToShow: 'isFullDetails',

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

								key: 'joining_date',
								children: [
									{
										key: 'joining_date',
										label: 'man_power_plan.joining_date',
										hasVisibilityOption: true,
										type: INPUT_BUILDER_TYPES.DATE,
										config: {
											classes: 'col-lg-6',
										},
										showWhen: {
											dependOn: 'specificFieldValue',
											affectingFieldKeyIs: 'immediately',
											affectingFieldValueInclude: ['', 'false'],
										},
										validations: {
											min: generateDateObject(new Date()),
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

								key: 'skills',
								label: 'man_power_plan.skills',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SKILLS,
								config: {
									multiple: true,
									isSearchable: true,
									classes: 'col-lg-6',
									withDeleted: true,
									closeOnSelect: false,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',

								key: 'languages',
								label: 'man_power_plan.languages_known',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.LANGUAGES,
								config: {
									multiple: true,
									isSearchable: true,
									classes: 'col-lg-6',
									closeOnSelect: false,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',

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

								key: 'gender',
								hasVisibilityOption: true,
								label: 'man_power_plan.gender',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.GENDERS,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',

								key: 'marital_status',
								hasVisibilityOption: true,
								label: 'man_power_plan.marital_status',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUSES,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',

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

						primaryFields: [
							// extends dynamic inputs
							{
								key: 'visible_to_jobseeker',
								label: 'man_power_plan.visible_to_jobseeker',
								value: false,
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								config: {
									translationsPrefix: 'man_power_plan',
									hideTopLabel: true,
									values: [
										{ value: true, label: 'yes' },
										{ value: false, label: 'no' },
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
						title: 'man_power_plan.internal_hiring',
						classes: '',
						hasPermissionToShow: 'internalHiring',

						primaryFields: [
							// extends dynamic inputs
							{
								key: 'internalHiring',
								label: 'man_power_plan.internalHiring',
								value: false,
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								answer: ['both'],
								config: {
									classes: 'col-12',
									hideTopLabel: true,
									translationsPrefix: 'man_power_plan',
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
							{
								key: 'targetedOrgStructures',
								label: '',
								placeholder: 'man_power_plan.targeted_org_structures',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								options: [],
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'internalHiring',
									affectingFieldValueInclude: ['yes'],
								},
								config: {
									hideTopLabel: true,
									multiple: true,
									classes: 'col-lg-6',
								},
								dropdownListApiKey: { apiKey: apiPaths.admin.orgStructure.getAll },
							},
							{
								key: 'convertToBePublicDate',
								label: '',
								placeholder: 'man_power_plan.convert_to_be_public_date',
								type: INPUT_BUILDER_TYPES.DATE,
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'internalHiring',
									affectingFieldValueInclude: ['yes'],
								},
								config: { hideTopLabel: true, classes: 'col-lg-6' },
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

						primaryFields: [
							{
								key: 'stage_template',
								label: 'man_power_plan.stage_template',
								hasPermissionToEdit: 'stageTemplate',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								dropdownListApiKey: { apiKey: apiPaths.admin.stagesBuilder.templates.list },

								hasPermissionToShow: 'stage_template',
								actionChangedKey: 'stageTemplateChanged',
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
								hasPermissionToEdit: 'stageTemplate',

								hasPermissionToShow: undefined,
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-12',
									multiple: true,
									closeOnSelect: false,
									withCheckboxes: true,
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

						primaryFields: [
							{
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

						primaryFields: [
							{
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

						primaryFields: [
							{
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

						primaryFields: [
							{
								hasPermissionToEdit: 'requisitionForm',
								key: 'requisition_type',
								label: '',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								validations: {
									exists: false,
								},
								config: {
									classes: 'col-12',
									hideTopLabel: true,
									translationsPrefix: 'man_power_plan',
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
							{
								key: 'number_of_applicants',
								hasPermissionToEdit: 'requisitionForm',
								label: '',
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'requisition_type',
									affectingFieldValueInclude: [`${REQUISITION_TYPES.REPLACEMENT}`],
								},
								type: INPUT_BUILDER_TYPES.COUNTER,
								config: {
									hideTopLabel: true,
									classes: 'col-12',
								},
								validations: {
									exists: true,
									min: 1,
								},
								answer: ['1'],
								actionChangedKey: 'numberOfVacanciesChanged',
							},
							{
								key: 'applicants_names',
								type: 'composite',
								label: '',
								config: {
									classes: 'col-12 ',
								},
								children: [
									{
										key: 'applicants_names',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										label: '',
										showWhen: {
											dependOn: 'specificFieldValue',
											affectingFieldKeyIs: 'requisition_type',
											affectingFieldValueInclude: [`${REQUISITION_TYPES.REPLACEMENT}`],
										},
										config: {
											classes: 'col-lg-6',
										},
									},
								],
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

						hasPermissionToShow: undefined,
						title: '',
						primaryFields: [
							{
								label: '',
								key: 'job_description',
								hasPermissionToShow: undefined,

								type: 'editor',
								actionChangedKey: 'jobDescriptionChanged',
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

						hasPermissionToShow: undefined,
						title: '',
						primaryFields: [
							{
								label: '',
								key: 'job_requirements',
								hasPermissionToShow: undefined,

								type: 'editor',
								actionChangedKey: 'jobRequirementsChanged',
							},
						],
					},
				],
			},
			{
				hasPermission: false,
				title: 'man_power_plan.benefits',
				hasPermissionToShow: 'benefitsSection',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',

						hasPermissionToShow: undefined,
						title: '',
						primaryFields: [
							{
								label: '',
								key: 'job_requirements',
								hasPermissionToShow: undefined,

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
		actionChanged: {
			orgStructure: ({ $event }) => {
				this.selectedOrgStructure = this.orgStructureList.find((orgs: any) => {
					return orgs.id === $event?.event?.id;
				});
				this.orgStructureLevels = this.selectedOrgStructure?.levels;
				this.loadOrgDependantSectionFields({
					sectionKey: SECTION_KEYS.ORG_STRUCTURE,
					onlyFirstFieldIsRequired: true,
					prefix: ORG_STRUCTURE_PREFIX.ORG_STRUCTURE,
					actionChangedKey: 'orgUnitDropdownChanged',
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
								prefix: ORG_STRUCTURE_PREFIX.HIRING_MANAGERS,
								actionChangedKey: 'hiringManagerDropdownChanged',
								showAs: this.canEditHiringManagers ? 'input' : 'info',
							});
						});
				} else {
					this.loadOrgDependantSectionFields({
						sectionKey: SECTION_KEYS.HIRING_MANAGERS,
						options: this.hiringManagerList,
						prefix: ORG_STRUCTURE_PREFIX.HIRING_MANAGERS,
						actionChangedKey: 'hiringManagerDropdownChanged',
						showAs: this.canEditHiringManagers ? 'input' : 'info',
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
								prefix: ORG_STRUCTURE_PREFIX.RECRUITERS,
								actionChangedKey: 'recruiterDropdownChanged',
								showAs: this.canEditRecruiters ? 'input' : 'info',
							});
						});
				} else {
					this.loadOrgDependantSectionFields({
						sectionKey: SECTION_KEYS.RECRUITERS,
						options: this.recruiterList,
						prefix: ORG_STRUCTURE_PREFIX.RECRUITERS,
						actionChangedKey: 'recruiterDropdownChanged',
						showAs: this.canEditRecruiters ? 'input' : 'info',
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
				this.jobRequirements.setValue($event);
			},
			jobDescriptionChanged: ({ $event }: { $event: string }) => {
				this.JobDescription.setValue($event);
			},
			jobTemplateChanged: ({
				$event,
				form,
			}: {
				$event: { event: { id: string; input: InputBase<Dropdown> }; input: DynamicInput };
				form: FormGroup;
			}) => {
				console.log($event);
				const formValues = {};
				const ignoreList = ['_v', 'created_by', 'updated_at'];
				this.utils.actionHandler.ShowFullDetails();
				this.http.get<JobTemplate>(`${apiPaths.admin.jobTemplates.get}/${$event.event.id}`).subscribe(data => {
					Object.entries(data).forEach(([key, value]) => {
						// console.log(key, value, typeof value)
						if (!ignoreList.includes(key)) {
							if (Array.isArray(value)) {
								const fieldSchema = this.getField({ fieldKey: key });
								if (fieldSchema) {
									value?.forEach(val => {
										fieldSchema.options?.unshift({ _id: val._id, option: val?.job_post });
									});
									console.log(fieldSchema);
									if (value.length) {
										formValues[key] = value.map(val => val._id);
									}
								}
								// console.log(key,)
							} else if (typeof value === 'object' && isNotNullable(value)) {
								// console.log(value)
								formValues[key] = value._id;
							} else {
								formValues[key] = value;
							}
						}
					});
					console.log(formValues);
					form.patchValue(formValues);
				});
			},
			stageTemplateChanged: ({
				$event,
				form,
			}: {
				$event: { event: { id: string; input: InputBase<Dropdown> }; input: DynamicInput };
				form: FormGroup;
			}) => {
				this.http
					.get<StagesList>(apiPaths.admin.stagesBuilder.stagesList, {
						params: { template: $event.event.id, sort: 'order:asc', limit: 4000 },
					})
					.subscribe(stages => {
						console.log(stages);
						const stageSchema = this.getField({ fieldKey: 'stages' });
						if (stageSchema) {
							stageSchema.options = stages.docs?.map(stage => {
								return {
									_id: stage._id,
									option: stage.name,
									disabled: stage.fixed,
								};
							});
							form.patchValue({
								[stageSchema.key]: stages.docs?.map(stage => {
									return stage._id;
								}),
							});
						}
					});
			},
			recruiterDropdownChanged: ({ $event }) => {
				console.log(
					'testDropdown',
					this.orgStructureLevels?.find(levels => {
						return levels._id === $event.event.id;
					}),
				);
				console.log($event);
			},
			hiringManagerDropdownChanged: ({ $event }) => {
				console.log($event);
			},
			orgUnitDropdownChanged: ({ $event }) => {
				console.log(this.orgStructureLevels);
				const index = this.orgStructureLevels?.findIndex((levels: any) => {
					return levels.name === $event.input.label;
				});
				if (index !== undefined && index >= 0) {
					console.log(`${ORG_STRUCTURE_PREFIX.HIRING_MANAGERS}_${this.orgStructureLevels?.[index].name}`);
					const hiringManagerSchema = this.getField({
						fieldKey: `${ORG_STRUCTURE_PREFIX.HIRING_MANAGERS}_${this.orgStructureLevels?.[index].name}`,
					});
					const recruiterSchema = this.getField({
						fieldKey: `${ORG_STRUCTURE_PREFIX.RECRUITERS}_${this.orgStructureLevels?.[index].name}`,
					});
					console.log();
					if (hiringManagerSchema && recruiterSchema) {
						hiringManagerSchema.config = { ...hiringManagerSchema.config, isDisabled: false };
						recruiterSchema.config = { ...recruiterSchema.config, isDisabled: false };
						console.log(hiringManagerSchema, recruiterSchema);
					}
				}
				console.log($event);
			},
			numberOfVacanciesChanged: ({ $event }) => {
				console.log($event);
			},
		},
		hasPermissionHandler: {
			isFullDetails: (): boolean => {
				return this.isFullDetails;
			},
			jobRequestLimitation: () => {
				return this.canEditJobRequestTimeFrame && this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB;
			},
			salaryScaleLevels: (): boolean => {
				return this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB && this.isFullDetails;
			},
			recruiter: () => {
				return this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB;
			},
			internalHiring: () => {
				return this.isFullDetails && this.currentUserService.isDefaultSystem();
			},
			stageTemplate: () => {
				return this.websiteSettings.stage_templates_enabled;
			},
			benefitsSection: () => {
				return this.suggestedJob !== JOB_SUGGESTION_ACTION.SUGGEST_JOB && this.isFullDetails;
			},
		},

		actionHandler: {
			ShowFullDetails: () => {
				this.isFullDetails = true;
			},
		},

		hasEditHandler: {
			stageTemplate: () => {
				return (!!this.numberOfApplications && !this.isCopy) || !this.canEditOnPublish;
			},
			requisitionForm: () => {
				return this.isDisabled || (this.isPublish && !this.canEditOnPublish);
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
		actionChangedKey,
		showAs,
	}: {
		sectionKey: string;
		options?: Option[];
		onlyFirstFieldIsRequired?: boolean;
		prefix: string;
		actionChangedKey: string;
		showAs?: 'input' | 'info';
	}): void {
		this.mz.mainSection.forEach((section: JobSubmitPrimarySection) => {
			section.primaryFieldsGroups.forEach((fieldGroup: PrimaryFieldsGroups) => {
				if (fieldGroup.key === sectionKey) {
					fieldGroup.primaryFields = [];
					this.selectedOrgStructure?.levels?.forEach((level: Level, index: number) => {
						fieldGroup.primaryFields.push({
							key: `${prefix}_${level.name}`,
							showAs,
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

							actionChangedKey,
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

	getField({ fieldKey }: { fieldKey: string }): DynamicInput | undefined {
		let wantedField: DynamicInput | undefined;

		this.mz.mainSection.forEach((section: JobSubmitPrimarySection) => {
			section.primaryFieldsGroups.forEach((fieldGroup: PrimaryFieldsGroups) => {
				// @ts-ignore
				fieldGroup.primaryFields.forEach(field => {
					if (fieldKey === field.key) {
						wantedField = field;
						return wantedField;
					}
				});
			});
		});
		return wantedField;
	}

	assignSuggestedJob() {
		this.suggestedJob =
			this.activatedRoute?.snapshot?.url[0]?.path === 'suggest-vacancy'
				? this.activatedRoute?.snapshot?.params.id
					? JOB_SUGGESTION_ACTION.CONVERT_SUGGESTED_JOB
					: JOB_SUGGESTION_ACTION.SUGGEST_JOB
				: JOB_SUGGESTION_ACTION.DEFAULT_JOB_ACTION;
	}
}
