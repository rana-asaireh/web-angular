import { JobSubmitField, JobSubmitSchema, SECTION_KEYS } from '@shared/models/job-submit.model';
import {
	DOC_EXTENSIONS,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	INPUT_BUILDER_TYPES,
	PDF_EXTENSIONS,
} from '@shared/constants/inputs';
import { apiPaths } from '@shared/api-paths';
import { FIXED_ROLES_KEYS } from '@shared/constants/roles';
import spacetime from 'spacetime';
import { City } from '@shared/models/countries-and-cities.model';
import { generateDateObject } from '@shared/utilities/dates';
import { REQUISITION_TYPES } from '@shared/constants/jobs';
import { NAME_REGEX } from '@shared/constants/regex';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

import { RegistrationForm } from '@shared/models/registration-form.model';
import { ExtraField } from '@shared/models/extra-field.model';

export function loadJobFormSchema({
	jobPost,
	websiteSettings,
	formatDropdownAnswer,
	jobExtraFields,
	selectedOrgStructure,
	currentLang,
	getApproversPrimaryFieldsAnswer,
	getHiringManagerPrimaryFieldsAnswer,
	filterByOrg,
	getOrgStructurePrimaryFieldsAnswer,
	canEditRecruiters,
	canEditApprovers,
	canEditHiringManagers,
	getItems,
	formatDynamicInputOptions,
	isCopy,
	canEditOnPublish,
}: {
	jobPost?: JobPostGETModel;
	websiteSettings: WebsiteSettings;
	formatDropdownAnswer: Function;
	jobExtraFields: ExtraField[];
	selectedOrgStructure: any;
	currentLang: string;
	getApproversPrimaryFieldsAnswer: Function;
	getHiringManagerPrimaryFieldsAnswer: Function;
	canEditRecruiters: boolean;
	filterByOrg: boolean;
	getOrgStructurePrimaryFieldsAnswer: Function;
	canEditApprovers: boolean;
	canEditHiringManagers: boolean;
	getItems: Function;
	formatDynamicInputOptions: Function;
	isCopy: boolean;
	canEditOnPublish: boolean;
}): JobSubmitSchema {
	return {
		languages: {
			key: 'languages',
			type: 'languages',
			label: '',
			config: {
				classes: 'bg-primary-5 col-12 mb-3 py-3 d-flex px-0',
			},
			actionChangedKey: 'languagesChanged',
		},

		mainSection: [
			{
				title: 'Job Information',
				classes: 'col-12',
				style: '',
				primaryFieldsGroups: [
					{
						title: '',
						classes: '',
						primaryFields: [
							// extends dynamic inputs
							{
								config: {
									hideTopLabel: false,
									classes: 'col-lg-4 col-xxl-3',
								},
								key: 'job_template', //should be typical to backend key
								label: 'man_power_plan.job_templates',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								options: formatDropdownAnswer({
									condition: !!jobPost?.job_template,
									answerId: jobPost?.job_template?._id,
									answerLabel: jobPost?.job_template?.title,
								}),
								dropdownListApiKey: {
									apiKey: apiPaths.admin.jobTemplates.get,
									lastPageScrolledTo: 1,
								},
								answer: [`${jobPost?.job_template?._id || ''}`],
								actionChangedKey: 'jobTemplateChanged',
								visibilityKey: 'job_template',
							},
							{
								key: 'job_code',
								label: 'man_power_plan.job_code',
								visibilityKey: 'job_code',
								type: INPUT_BUILDER_TYPES.TEXT_INPUT,
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
								answer: [`${jobPost?.job_code || ''}`],
								hasPermissionToEdit: 'jobCode',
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
								visibilityKey: 'title',
								answer: [`${jobPost?.basic_details.title || ''}`],
							},
							{
								key: 'org_structure',
								label: 'man_power_plan.org_structure',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								visibilityKey: 'org_structure',
								actionChangedKey: 'orgStructure',
								dropdownListApiKey: {
									apiKey: apiPaths.admin.orgStructure.currentUser,
									storeResponseInLocalKey: 'orgStructureList',
									searchKey: 'search',
									lastPageScrolledTo: 1,
								},
								options: formatDropdownAnswer({
									condition: !!selectedOrgStructure,
									answerId: selectedOrgStructure?._id,
									answerLabel: selectedOrgStructure?.name,
								}),
								answer: [`${selectedOrgStructure?._id || ''}`],
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								key: 'number_of_vacancies',
								visibilityKey: 'number_of_vacancies',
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
								answer: [
									`${
										jobPost?.basic_details?.number_of_vacancies ||
										websiteSettings?.number_of_vacancies ||
										[]
									}`,
								],
							},
							{
								key: 'budgeted',
								visibilityKey: 'budgeted',
								label: 'budgeted',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								validations: {
									exists: true,
									isFloat: true,
								},
								answer: [`${jobPost?.basic_details?.budgeted ?? ''}`],
								config: {
									translationsPrefix: 'man_power_plan',
									values: [
										{ value: 'true', label: 'yes' },
										{ value: 'false', label: 'no' },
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
								visibilityKey: 'jobRequestLimited',
								key: 'isJobRequestLimited',
								label: 'man_power_plan.is_job_request_limited',

								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								config: {
									hideTopLabel: true,
									isSwitch: true,
									switchSize: 'sm',
									classes: 'col-12',
								},
								value: !!jobPost?.basic_details.job_request_limited ?? false,
							},
							{
								visibilityKey: 'jobRequestLimited',

								key: 'jobRequestStartDate',
								label: 'man_power_plan.from',
								answer: [`${jobPost?.basic_details?.job_request_limited?.from || new Date()}`],
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'isJobRequestLimited',
									affectingFieldValueInclude: ['true'],
								},
								type: INPUT_BUILDER_TYPES.DATE,
								config: {
									classes: 'col-lg-3',
								},
								validations: {
									min_date: 'now',
								},
								actionChangedKey: 'jobRequestStartDateChanged',
							},
							{
								visibilityKey: 'jobRequestLimited',
								key: 'jobRequestEndDate',
								label: 'man_power_plan.to',
								answer: [
									`${
										jobPost?.basic_details?.job_request_limited?.to ||
										spacetime().add(1, 'day').toNativeDate() ||
										''
									}`,
								],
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
								validations: {
									min: generateDateObject(spacetime().add(1, 'day').toNativeDate()),
								},
							},
						],
					},
					{
						title: 'man_power_plan.org_structure',
						classes: '',
						key: SECTION_KEYS.ORG_STRUCTURE,

						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
						primaryFields:
							getOrgStructurePrimaryFieldsAnswer({
								selectedOrgStructure,
								jobPost,
								formatDropdownAnswer,
								websiteSettings,
								getItems,
								currentLang,
								formatDynamicInputOptions,
							}) || [],
					},
					{
						title: 'man_power_plan.salary_scale_structure',
						hasPermissionToShow: 'salaryScaleLevels',

						dynamicFieldsApi: {
							apiKey: apiPaths.admin.offerSettings.salaryScaleLevels,
							visibilityKey: 'salary_scale_units',
						},
						primaryFields: [],
					},
					{
						title: 'man_power_plan.hiring_managers_v2',
						key: SECTION_KEYS.HIRING_MANAGERS,

						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
						primaryFields:
							getHiringManagerPrimaryFieldsAnswer({
								selectedOrgStructure,
								canEditHiringManagers,
								jobPost,
								getItems,
								formatDynamicInputOptions,
							}) || [],
					},
					{
						title: 'man_power_plan.approvers',
						key: SECTION_KEYS.APPROVERS,

						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
						primaryFields:
							getApproversPrimaryFieldsAnswer({
								selectedOrgStructure,
								canEditApprovers,
								jobPost,
								getItems,
								formatDynamicInputOptions,
							}) || [],
					},
					{
						title: 'man_power_plan.recruiters_v2',
						classes: '',
						key: SECTION_KEYS.RECRUITERS,
						primaryFields: [
							{
								key: 'recruiters',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								label: '',
								showAs: canEditRecruiters ? 'input' : 'info',
								visibilityKey: 'org_structure',
								answer: jobPost?.basic_details?.recruiters?.map(recruiter => {
									return canEditRecruiters ? recruiter._id : recruiter.full_name;
								}),
								options:
									jobPost?.basic_details?.recruiters?.map(recruiter => {
										return {
											_id: recruiter._id,
											option: recruiter.full_name,
										};
									}) || [],
								config: {
									hideTopLabel: true,
									multiple: true,
									isSearchable: true,
									classes: 'col-lg-6',
								},
								dropdownListApiKey: {
									apiKey: `${apiPaths.admin.users.find}?role_key=${FIXED_ROLES_KEYS.RECRUITER}`,
									params: {
										status: 'active',
										...(filterByOrg && {
											name: 'org_structures',
											value: selectedOrgStructure?._id,
										}),
									},
									lastPageScrolledTo: 1,
								},
							},
						],
						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
					},
					{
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
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								visibilityKey: 'jobType',
								answer: [`${jobPost?.extra_details?.job_type?._id || ''}`],
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
									currentOption: {
										id: -1,
										key: jobPost?.extra_details?.job_type?._id,
										value: jobPost?.extra_details?.job_type?.job_seeker,
									},
								},
								actionChangedKey: 'jobTypeDropdownChanged',
							},
							{
								key: 'contract_period',
								hasPermissionToShow: 'contractPeriod',
								visibilityKey: 'contractPeriod',
								label: 'man_power_plan.contract_periods',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CONTRACT_PERIODS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
								options: formatDropdownAnswer({
									condition: !!jobPost?.extra_details?.contract_period,
									answerId: jobPost?.extra_details?.contract_period?._id,
									answerLabel:
										jobPost?.extra_details?.contract_period?.translations?.[currentLang]
											?.job_post || jobPost?.extra_details?.contract_period?.name,
								}),
								answer: [`${jobPost?.extra_details?.contract_period?._id || ''}`],
							},
							{
								hasPermissionToShow: 'isFullDetails',
								visibilityKey: 'jobStartDate',
								key: 'start_date',
								answer: [`${jobPost?.extra_details?.start_date || new Date() || ''}`],

								label: 'man_power_plan.job_start_date',
								type: INPUT_BUILDER_TYPES.DATE,
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
								},
								actionChangedKey: 'jobStartDateChanged',
							},
							{
								hasPermissionToShow: 'isFullDetails',
								answer: [
									`${
										jobPost?.extra_details?.expiry_date
											? new Date(jobPost.extra_details.expiry_date) <= new Date()
												? spacetime().add(1, 'day').toNativeDate()
												: jobPost.extra_details.expiry_date
											: ''
									}`,
								],
								visibilityKey: 'jobExpiryDate',
								key: 'expiry_date',
								label: 'man_power_plan.job_expiry_date',
								type: INPUT_BUILDER_TYPES.DATE,
								validations: {
									exists: true,
								},
								config: { defaultEmpty: true, classes: 'col-lg-4 col-xxl-3' },
							},
							{
								hasPermissionToShow: 'isFullDetails',
								answer: [
									`${
										jobPost?.extra_details?.job_country?._id ||
										websiteSettings.default_values?.job_post_country_of_residence?._id ||
										''
									}`,
								],
								key: 'job_country',
								label: 'man_power_plan.country_of_the_job',
								visibilityKey: 'countryOfTheJob',
								value: false,
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
								actionChangedKey: 'jobCountryChanged',
							},
							{
								hasPermissionToShow: 'isFullDetails',

								key: 'job_city',
								visibilityKey: 'cityOfTheJob',
								label: 'man_power_plan.city_of_the_job',
								answer: jobPost?.extra_details?.job_city
									? jobPost?.extra_details?.job_city?.map((city: City) => city._id || undefined)
									: websiteSettings.default_values?.job_post_city
									? [`${websiteSettings.default_values?.job_post_city?._id}`]
									: undefined,
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CITIES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-lg-4 col-xxl-3',
									multiple: true,
									withDeleted: true,
									closeOnSelect: false,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								key: 'questionnaire',
								visibilityKey: 'jobQuestionsGroups',
								label: 'man_power_plan.job_question_groups',
								answer: jobPost?.questionnaires?.map(questionnaire => questionnaire._id),
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								dropdownListApiKey: {
									apiKey: apiPaths.admin.jobQuestions.getAll,
									lastPageScrolledTo: 1,
								},
								options:
									jobPost?.questionnaires?.map(questionnaire => {
										return {
											_id: questionnaire._id,
											option: questionnaire.name,
										};
									}) || [],
								config: {
									multiple: true,
									closeOnSelect: false,
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								key: 'sector',
								label: 'man_power_plan.sector',
								visibilityKey: 'sector',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SECTORS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								answer: [
									`${
										jobPost?.extra_details?.sector?._id ||
										websiteSettings.default_values?.job_post_sector?._id ||
										''
									}`,
								],
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
								options: formatDropdownAnswer({
									condition: !!jobPost?.extra_details?.sector,
									answerId: jobPost?.extra_details?.sector?._id,
									answerLabel: jobPost?.extra_details?.sector?.translations?.[currentLang]?.jobPost,
								}),
							},
							{
								hasPermissionToShow: 'isFullDetails',
								key: 'functional_area',
								label: 'man_power_plan.functional_area',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								visibilityKey: 'functionalArea',
								answer: [`${jobPost?.extra_details?.functional_area?._id || ''}`],
								options: formatDropdownAnswer({
									condition: !!jobPost?.extra_details?.functional_area,
									answerId: jobPost?.extra_details?.functional_area?._id,
									answerLabel:
										jobPost?.extra_details?.functional_area?.translations?.[currentLang]?.jobPost,
								}),
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
							{
								key: 'minimum_education',
								label: 'man_power_plan.minimum_education',
								visibilityKey: 'minimumEducation',
								answer: [
									`${
										jobPost?.extra_details?.minimum_education?._id ||
										websiteSettings.default_values?.job_post_minimum_education?._id ||
										''
									}`,
								],
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
								validations: {
									exists: true,
								},
							},
							{
								key: 'years_of_experience',
								label: 'man_power_plan.years_of_experience',
								type: 'custom',
								config: {
									classes: 'd-flex flex-column col-lg-4 col-xxl-3',
								},
								children: [
									{
										key: 'years_of_experience_from',
										label: '',
										placeholder: 'man_power_plan.from',
										answer: [`${jobPost?.extra_details?.years_of_experience_from || ''}`],
										visibilityKey: 'experienceLevel',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										config: {
											classes: ' col-lg-6',
											hideTopLabel: true,
										},
										validations: {
											isFloat: true,
											min: 0,
										},
									},
									{
										key: 'years_of_experience_to',
										label: '',
										visibilityKey: 'experienceLevel',
										answer: [`${jobPost?.extra_details?.years_of_experience_to || ''}`],
										placeholder: 'man_power_plan.to',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										config: {
											classes: 'col-lg-6',
											hideTopLabel: true,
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
								visibilityKey: 'experienceLevel',
								label: 'man_power_plan.experience_level',
								answer: [`${jobPost?.extra_details?.experience_level?._id || ''}`],
								options: formatDropdownAnswer({
									condition: !!jobPost?.extra_details?.experience_level,
									answerId: jobPost?.extra_details?.experience_level?._id,
									answerLabel:
										jobPost?.extra_details?.experience_level?.translations?.[currentLang]?.jobPost,
								}),
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVELS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
							{
								key: 'monthly_salary_range',
								label: 'man_power_plan.monthly_salary_range',
								hasVisibilityOption: true,
								type: 'custom',
								hasPermissionToShow: 'monthly_salary_range',
								visibilityKey: 'monthly_salary_range',
								config: {
									classes: 'd-flex flex-column',
								},
								children: [
									{
										key: 'expected_monthly_salary_from',
										label: 'man_power_plan.monthly_salary_range',
										placeholder: 'man_power_plan.from',
										visibilityKey: 'monthly_salary_range',
										answer: [`${jobPost?.extra_details?.expected_monthly_salary_from || ''}`],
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
									{
										key: 'expected_monthly_salary_to',
										label: 'man_power_plan.salary_range_to',
										placeholder: 'man_power_plan.to',
										visibilityKey: 'monthly_salary_range',
										answer: [`${jobPost?.extra_details?.expected_monthly_salary_to || ''}`],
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
								visibilityKey: 'salaryCurrency',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

								answer: [
									`${
										jobPost?.extra_details?.salary_currency?._id ||
										websiteSettings.default_currency_obj?._id ||
										''
									}`,
								],
								options: jobPost?.extra_details?.salary_currency?._id
									? formatDropdownAnswer({
											condition: !!jobPost?.extra_details?.salary_currency,
											answerId: jobPost?.extra_details?.salary_currency?._id,
											answerLabel:
												jobPost?.extra_details?.salary_currency?.translations?.[currentLang]
													?.jobPost || jobPost?.extra_details?.salary_currency?.name,
									  })
									: formatDropdownAnswer({
											condition: !!websiteSettings.default_currency_obj,
											answerId: websiteSettings?.default_currency_obj?._id,
											answerLabel:
												websiteSettings.default_currency_obj?.translations?.[currentLang]
													?.jobPost || websiteSettings.default_currency_obj.name,
									  }),
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								label: 'man_power_plan.joining_date',
								hasVisibilityOption: true,
								key: 'composite_joining_date',
								children: [
									{
										key: 'joining_date',
										label: 'man_power_plan.joining_date',
										visibilityKey: 'joining_date',
										type: INPUT_BUILDER_TYPES.DATE,
										answer: [`${jobPost?.extra_details?.joining_date || new Date()}`],
										config: {
											classes: 'col-lg-6',
											hideTopLabel: true,
										},
										showWhen: {
											dependOn: 'specificFieldValue',
											affectingFieldKeyIs: 'immediately',
											affectingFieldValueInclude: ['', 'false'],
										},
										validations: {
											min: generateDateObject(jobPost?.extra_details?.start_date || new Date()),
										},
									},
									{
										key: 'immediately',
										visibilityKey: 'joining_date',
										label: 'man_power_plan.immediately',
										type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
										config: {
											hideTopLabel: true,
											classes: 'col-lg-6',
										},
									},
								],

								type: 'custom',
								config: {
									classes: 'd-flex flex-column col-lg-6',
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								key: 'skills',
								label: 'man_power_plan.skills',
								visibilityKey: 'skills',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								answer: jobPost?.preferable?.skills?.map(skill => skill._id || '') || undefined,
								dropdown_values_key: DROPDOWN_VALUES.SKILLS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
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
								visibilityKey: 'visaStatus',
								key: 'visa_status',
								label: 'man_power_plan.visa_status',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								answer: [
									`${
										jobPost?.preferable?.visa_status?._id ||
										websiteSettings.default_values?.job_post_visa_status?._id ||
										''
									}`,
								],
								dropdown_values_key: DROPDOWN_VALUES.VISA_STATUSES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								visibilityKey: 'nationalities',
								key: 'nationalities',
								label: 'man_power_plan.nationalities',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								answer:
									jobPost?.preferable?.nationalities?.map(nationality => nationality._id) || [
										`${websiteSettings.default_values?.job_post_nationality?._id}`,
									] ||
									undefined,
								dropdown_values_key: DROPDOWN_VALUES.NATIONALITIES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								config: {
									classes: 'col-lg-4 col-xxl-3',
									multiple: true,
									withDeleted: true,
									closeOnSelect: false,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								visibilityKey: 'country',
								key: 'country_of_residence',
								label: 'man_power_plan.country_of_residence',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								answer: [
									`${
										jobPost?.preferable?.country?._id ||
										websiteSettings.default_values?.job_post_country_of_residence?._id ||
										''
									}`,
								],
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								visibilityKey: 'gender',
								key: 'gender',
								hasVisibilityOption: true,
								label: 'man_power_plan.gender',
								answer: [`${jobPost?.preferable?.gender?._id || ''}`],
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.GENDERS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								config: {
									classes: 'col-lg-4 col-xxl-3',
									hideTopLabel: true,
									withDeleted: true,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								visibilityKey: 'maritalStatus',
								key: 'marital_status',
								hasVisibilityOption: true,
								label: 'man_power_plan.marital_status',
								answer: [`${jobPost?.preferable?.marital_status?._id || ''}`],
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUSES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								options: [],
								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
									hideTopLabel: true,
								},
							},
							{
								hasPermissionToShow: 'isFullDetails',
								visibilityKey: 'drivingLicense',
								key: 'driving_license',
								label: 'man_power_plan.driving_license',
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.preferable?.driving_license || false,
								config: {
									placeHolder: 'man_power_plan.i_have_driving_license',
									classes: 'col-lg-4 col-xxl-3',
								},
							},
							{
								hasPermissionToShow: 'contractType',
								visibilityKey: 'contract_type',
								key: 'contract_type',
								answer: [`${jobPost?.extra_details?.contract_type?._id || ''}`],
								label: 'man_power_plan.contract_type',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CONTRACT_TYPES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,

								config: {
									classes: 'col-lg-4 col-xxl-3',
									withDeleted: true,
								},
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.languages_known',
				classes: 'col-12',
				hasPermissionToShow: 'isFullDetails',
				primaryFieldsGroups: [
					{
						primaryFields: [
							{
								key: 'languagesKnown',
								type: 'composite',
								visibilityKey: 'languagesKnown',
								label: '',
								config: {
									classes: 'd-flex flex-wrap col-12',
								},
								compositeFieldAnswer: jobPost?.preferable?.languages?.map(({ language, level }) => {
									return {
										language: language._id,
										level,
									};
								}),
								children: [
									{
										key: 'languages',
										type: 'composite',
										visibilityKey: 'languagesKnown',
										label: '',
										config: {
											classes: 'col-lg-6 d-flex flex-wrap px-0 fit-height-content row-gap-2',
										},

										children: [
											{
												hasPermissionToShow: 'isFullDetails',
												visibilityKey: 'languagesKnown',
												key: 'language',
												label: 'man_power_plan.language_v1',
												type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
												dropdown_values_key: DROPDOWN_VALUES.LANGUAGES,
												dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
												config: {
													isSearchable: true,
													classes: 'col-lg-6',
													withDeleted: true,
												},
												validations: {
													exists: true,
												},
											},
											{
												key: 'level',
												type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
												visibilityKey: 'languagesKnown',
												label: 'job_seeker.experience_level',
												options: [
													{ _id: 'beginner', option: 'fields_list.beginner' },
													{ _id: 'intermediate', option: 'fields_list.intermediate' },
													{ _id: 'expert', option: 'fields_list.expert' },
												],
												config: {
													classes: 'col-lg-6 px-lg-2',
												},
												validations: {
													exists: true,
												},
											},
										],
									},
								],
							},
						],
					},
				],
			},
			{
				classes: 'col-lg-6',
				hasPermissionToShow: 'isFullDetails',
				primaryFieldsGroups: [
					{
						title: 'man_power_plan.visible_to_jobseeker',
						withAsterisk: true,
						primaryFields: [
							// extends dynamic inputs
							{
								key: 'visible_to_jobseeker',
								visibilityKey: 'visibleToJobseeker',
								label: 'man_power_plan.visible_to_jobseeker',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								answer: [`${jobPost?.visible_to_jobseeker ?? ''}`],
								config: {
									translationsPrefix: 'man_power_plan',
									hideTopLabel: true,
									values: [
										{ value: 'true', label: 'yes' },
										{ value: 'false', label: 'no' },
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
				classes: 'col-lg-6',
				hasPermissionToShow: 'isFullDetails',
				primaryFieldsGroups: [
					{
						title: 'man_power_plan.internal_hiring',
						withAsterisk: true,
						hasPermissionToShow: 'internalHiring',

						primaryFields: [
							// extends dynamic inputs
							{
								key: 'internal_hiring',
								label: 'man_power_plan.internalHiring',
								value: false,
								visibilityKey: 'internalHiring',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								answer: [`${jobPost?.extra_details?.internal_hiring || 'both'}`],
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
								key: 'targeted_org_structures',
								label: '',
								placeholder: 'man_power_plan.targeted_org_structures',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								options:
									jobPost?.extra_details?.targeted_org_structures.map(org => {
										return {
											_id: org._id,
											option: org.name || '',
										};
									}) || [],
								answer: jobPost?.extra_details?.targeted_org_structures.map(org => {
									return org._id;
								}),
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'internal_hiring',
									affectingFieldValueInclude: ['yes'],
								},
								config: {
									hideTopLabel: true,
									multiple: true,
									classes: 'col-lg-6',
								},
								dropdownListApiKey: {
									apiKey: apiPaths.admin.orgStructure.getAll,
									lastPageScrolledTo: 1,
								},
								visibilityKey: 'internalHiring',
							},
							{
								key: 'convertToBePublicDate',
								label: '',
								placeholder: 'man_power_plan.convert_to_be_public_date',
								type: INPUT_BUILDER_TYPES.DATE,
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'internal_hiring',
									affectingFieldValueInclude: ['yes'],
								},
								config: { hideTopLabel: true, classes: 'col-lg-6' },
								visibilityKey: 'internalHiring',
							},
						],
					},
				],
			},
			{
				hasPermissionToShow: 'isFullDetails',
				title: 'man_power_plan.application_stages',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						primaryFields: [
							{
								key: 'stage_template',
								visibilityKey: 'stages',
								label: 'man_power_plan.stage_template',
								hasPermissionToEdit: 'stageTemplate',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								answer: jobPost?.stage_template ? [`${jobPost?.stage_template?._id}`] : [],
								options: formatDropdownAnswer({
									condition: !!jobPost?.stage_template,
									answerId: jobPost?.stage_template?._id,
									answerLabel: jobPost?.stage_template?.translations?.[currentLang].name,
								}),
								dropdownListApiKey: {
									apiKey: apiPaths.admin.stagesBuilder.templates.list,
									lastPageScrolledTo: 1,
								},
								showWhen: {
									dependOn: 'settings',
									affectingFieldKeyIs: 'stage_templates_enabled',
								},
								actionChangedKey: 'stageTemplateChanged',
								validations: {
									exists: true,
								},
								config: {
									classes: 'col-12',
									isReadOnly: (!!jobPost?.applicants_count && !isCopy) || !canEditOnPublish,
								},
							},
							{
								key: 'stages',
								visibilityKey: 'stages',
								label: 'man_power_plan.select_the_stages_you_want_to_use',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								hasPermissionToEdit: 'stageTemplate',
								actionChangedKey: 'stagesChanged',
								options:
									jobPost?.stages_clone.map(stage => {
										return {
											_id: stage._id,
											option: stage?.translations?.[currentLang]?.name || stage.name,
											disabled: stage?.fixed,
										};
									}) || [],
								...(!websiteSettings?.stage_templates_enabled && {
									dropdownListApiKey: {
										apiKey: apiPaths.admin.jobPosting.getStages,
										patchValueByDefault: !jobPost?.stages_clone.length,
										lastPageScrolledTo: 1,
									},
								}),
								validations: {
									exists: true,
								},
								answer:
									jobPost?.stages_clone?.map(stage => {
										return stage._id;
									}) || undefined,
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
				title: 'settings.sorting_criteria.sorting_criteria',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						primaryFields: [
							{
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								key: 'similar_job_titles',
								visibilityKey: 'similar_job_titles',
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
								visibilityKey: 'similar_majors',
								label: 'settings.sorting_criteria.similar_majors',
								placeholder: 'others.select',
								options: [],
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,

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
				title: 'inviews.choose_target_profile',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						showWhen: {
							dependOn: 'anyFieldValue',
							affectingFieldKeyIs: 'org_structure',
						},
						key: SECTION_KEYS.INVIEWS,
						primaryFields: [],
					},
				],
			},
			{
				title: 'man_power_plan.additional_information',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-lg-6',
				primaryFieldsGroups: [
					{
						primaryFields: [
							{
								key: 'jobseeker_registration_form',
								visibilityKey: 'jobseeker_registration_form',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								label: 'man_power_plan.targeted_jobseeker_registration_forms',
								placeholder: 'others.select',
								dropdownListApiKey: {
									apiKey: `${apiPaths.jobSeeker.getRegistrationFormsList}?selected=true`,
									lastPageScrolledTo: 1,
								},
								answer:
									((jobPost?.extra_details
										.jobseeker_registration_form as unknown) as Array<RegistrationForm>)?.map(
										jobSeekerRegistrationForm => jobSeekerRegistrationForm._id,
									) || [],
								options:
									formatDynamicInputOptions({
										list: jobPost?.extra_details?.jobseeker_registration_form,
									}) || [],
								config: {
									isSearchable: true,
									multiple: true,
									classes: 'col-12',
								},
							},
							{
								key: 'age_group',
								placeholder: '',
								visibilityKey: 'criteriaAgeGroup',
								label: 'man_power_plan.age_group',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.AGE_GROUPS,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								validations: {
									exists: false,
								},
								answer: [`${jobPost?.extra_details?.age_group?._id || ''}`],
								config: {
									classes: 'col-12',
									withDeleted: true,
								},
							},
							{
								key: 'certificates',
								placeholder: '',
								visibilityKey: 'certificates',
								label: 'settings.dropdown_values.certificates',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CERTIFICATES,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
								validations: {
									exists: false,
								},
								config: {
									multiple: true,
									withDeleted: true,
									classes: 'col-12',
								},
								answer: jobPost?.extra_details?.certifications?.map(certificate => certificate._id),
								options: [],
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.requisition_type',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-lg-6',
				primaryFieldsGroups: [
					{
						primaryFields: [
							{
								hasPermissionToEdit: 'requisitionForm',
								visibilityKey: 'requisition_type',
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
								answer: [
									`${jobPost?.basic_details?.requisition_type || REQUISITION_TYPES.NEW_VACANCY}`,
								],
								options: [],
								actionChangedKey: 'requisitionTypeChanged',
							},
							{
								key: 'number_of_applicants',
								hasPermissionToEdit: 'requisitionForm',
								visibilityKey: 'requisition_type',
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
								answer: [`${jobPost?.basic_details.applicants_names?.length || 1}`],
								actionChangedKey: 'numberOfVacanciesChanged',
							},
							{
								key: 'applicants_names',
								visibilityKey: 'requisition_type',
								type: 'composite',
								label: '',
								compositeFieldAnswer:
									jobPost?.basic_details?.applicants_names?.map(applicants_names => {
										return { applicants_names };
									}) || [],
								showWhen: {
									dependOn: 'specificFieldValue',
									affectingFieldKeyIs: 'requisition_type',
									affectingFieldValueInclude: [`${REQUISITION_TYPES.REPLACEMENT}`],
								},
								config: {
									classes: 'd-flex flex-wrap col-12 row-gap-2',
									hideAddMoreButton: true,
									ignoreBorderBetweenCompositeFields: true,
								},
								children: [
									{
										key: 'applicants_names',
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										visibilityKey: 'requisition_type',
										label: 'man_power_plan.candidate_name',
										showWhen: {
											dependOn: 'specificFieldValue',
											affectingFieldKeyIs: 'requisition_type',
											affectingFieldValueInclude: [`${REQUISITION_TYPES.REPLACEMENT}`],
										},
										config: {
											classes: 'col-lg-6 px-lg-2',
										},
										validations: {
											exists: true,
										},
										answer: [''],
									},
								],
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.job_description',
				withAsterisk: true,
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',
						primaryFields: [
							{
								label: '',
								key: 'job_description',
								visibilityKey: 'jobDescription',
								type: 'editor',
								answer: [`${jobPost?.extra_details?.job_description || ''}`],
								actionChangedKey: 'jobDescriptionChanged',
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.job_requirements',
				withAsterisk: true,
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',
						title: '',
						primaryFields: [
							{
								label: '',
								key: 'job_requirements',
								visibilityKey: 'jobRequirements',
								type: 'editor',
								answer: [`${jobPost?.extra_details?.job_requirements || ''}`],
								actionChangedKey: 'jobRequirementsChanged',
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.benefits',
				hasPermissionToShow: 'benefitsSection',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',

						title: '',
						primaryFields: [
							{
								label: '',
								key: 'benefits',
								visibilityKey: 'benefits_section',
								answer:
									jobPost?.extra_details?.benefits?.map(benefit => {
										return benefit._id;
									}) ?? [],
								type: 'benefits',
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.selection_criteria',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						classes: 'col-12',
						primaryFields: [
							{
								key: 'applicant_location',
								label: 'man_power_plan.criteriaApplicantLocation',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								showWhen: {
									dependOn: 'anyFieldValue',
									affectingFieldKeyIs: 'job_country',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.applicant_location,
							},
							{
								key: 'applicant_city',
								label: 'man_power_plan.criteriaApplicantCity',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								showWhen: {
									dependOn: 'anyFieldValue',
									affectingFieldKeyIs: 'job_city',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.applicant_city,
							},
							{
								key: 'applicant_years_of_experience',
								label: 'man_power_plan.criteriaYearOfExperience',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								showWhen: {
									dependOn: 'anyFieldValue',
									affectingFieldKeyIs: 'years_of_experience_from',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.years_of_experience,
							},
							{
								showWhen: { affectingFieldKeyIs: 'nationalities', dependOn: 'anyFieldValue' },
								key: 'applicant_nationality',
								visibilityKey: 'selection_criteria',
								label: 'man_power_plan.criteriaApplicantNationality',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.applicant_nationality,
							},
							{
								showWhen: {
									dependOn: 'anyFieldValue',
									affectingFieldKeyIs: 'experience_level',
								},
								key: 'applicant_experience_level',
								label: 'man_power_plan.criteriaExperienceLevel',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.experience_level,
							},
							{
								showWhen: { affectingFieldKeyIs: 'gender', dependOn: 'anyFieldValue' },
								key: 'applicant_gender',
								label: 'man_power_plan.criteriaGender',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.gender,
							},
							{
								showWhen: {
									dependOn: 'anyFieldValue',
									affectingFieldKeyIs: 'languagesKnown',
								},
								key: 'applicant_language',
								label: 'man_power_plan.criteriaLanguage',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.language,
							},
							{
								showWhen: {
									dependOn: 'anyFieldValue',
									affectingFieldKeyIs: 'jobseeker_registration_form',
								},
								key: 'applicant_jobseeker_registration_form',
								visibilityKey: 'selection_criteria',
								label: 'man_power_plan.criteriaJobseekerRegistrationForm',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.jobseeker_registration_form,
							},
							{
								showWhen: { dependOn: 'anyFieldValue', affectingFieldKeyIs: 'age_group' },
								key: 'applicant_age_group',
								label: 'man_power_plan.criteriaAgeGroup',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.age_group,
							},
							{
								showWhen: { dependOn: 'anyFieldValue', affectingFieldKeyIs: 'minimum_education' },
								key: 'applicant_education_level',
								label: 'man_power_plan.criteriaEducationLevel',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.education_level,
							},
							{
								showWhen: { dependOn: 'anyFieldValue', affectingFieldKeyIs: 'sector' },
								label: 'man_power_plan.criteriaSector',
								visibilityKey: 'selection_criteria',
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								key: 'applicant_sector',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								value: jobPost?.selection_criteria?.sector,
							},
							{
								key: 'applicant_functional_area',
								label: 'man_power_plan.criteriaFunctionArea',
								visibilityKey: 'selection_criteria',
								config: {
									hideTopLabel: true,
									classes: 'col-lg-6',
								},
								showWhen: {
									dependOn: 'anyFieldValue',
									affectingFieldKeyIs: 'functional_area',
								},
								type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
								value: jobPost?.selection_criteria?.functional_area,
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.add_nominee_optional',
				hasPermissionToShow: 'nominee',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						primaryFields: [
							{
								key: 'nominated_candidates',
								type: 'composite',
								visibilityKey: 'nominated_candidates',
								label: '',
								config: {
									classes: 'd-flex flex-wrap col-12',
									answerTemplate: 'nominated_candidates',
								},
								children: [
									{
										key: 'nominated_candidates',
										type: 'composite',
										visibilityKey: 'nominated_candidates',
										label: '',
										config: {
											classes: 'col-lg-6 d-flex flex-wrap px-0 fit-height-content row-gap-2',
										},
										children: [
											{
												key: 'first_name',
												type: INPUT_BUILDER_TYPES.TEXT_INPUT,
												label: 'man_power_plan.first_name',
												visibilityKey: 'nominated_candidates',

												validations: {
													exists: true,
													min: 2,
													max: 50,
													pattern: NAME_REGEX,
												},
												config: {
													classes: 'col-lg-6 px-0 ',
												},
											},
											{
												key: 'last_name',
												type: INPUT_BUILDER_TYPES.TEXT_INPUT,
												visibilityKey: 'nominated_candidates',

												label: 'man_power_plan.last_name',
												validations: {
													exists: true,
													min: 2,
													max: 50,
													pattern: NAME_REGEX,
												},
												config: {
													classes: 'col-lg-6 px-0 ',
												},
											},
											{
												key: 'email',
												type: INPUT_BUILDER_TYPES.TEXT_INPUT,
												visibilityKey: 'nominated_candidates',

												label: 'man_power_plan.email',
												validations: { exists: true, isEmail: true },
												config: {
													classes: 'col-lg-6 px-0 ',
												},
											},
											{
												key: 'phone_number',
												visibilityKey: 'nominated_candidates',

												type: INPUT_BUILDER_TYPES.PHONE,
												label: 'man_power_plan.phone_number_v1',
												value: '',
												validations: { exists: true },
												config: {
													classes: 'col-lg-6 px-0 ',
												},
											},
										],
									},
									{
										key: 'cv',
										label: 'man_power_plan.upload_cv',
										visibilityKey: 'nominated_candidates',

										config: {
											hideTopLabel: true,
											accept: '.pdf,.doc,.docx',
											extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
											icon: 'ri-file-pdf-line',
											classes: 'text-primary col-lg-5',
											mainHint: 'man_power_plan.upload_cv',
											fileMaxSize: '3',
											showPreviewContainer: true,
										},
										type: INPUT_BUILDER_TYPES.UPLOAD,
									},
								],
							},
						],
					},
				],
			},
			{
				title: 'man_power_plan.extra_fields',
				hasPermissionToShow: 'isFullDetails',
				classes: 'col-12',
				primaryFieldsGroups: [
					{
						...(!jobPost?.job_extra_fields?.length && {
							dynamicFieldsApi: {
								apiKey: apiPaths.admin.jobExtraFields.getAll,
								params: { limit: '100' },
								storeResponseInLocalKey: 'jobExtraFields',
							},
						}),
						primaryFields:
							jobPost?.job_extra_fields?.map((jobExtraField: JobSubmitField) => {
								jobExtraFields.push(jobExtraField);
								return {
									...jobExtraField,
									config: {
										...jobExtraField.config,
										classes: 'col-lg-3',
										fieldClasses: 'd-block p-3 border h-100',
									},
								};
							}) || [],
					},
				],
			},
		],
	};
}
