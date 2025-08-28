import { Injectable } from '@angular/core';
import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import {
	INPUT_BUILDER_TYPES,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	GRADES,
	PDF_EXTENSIONS,
	INPUT_DEPENDENCY_CONDITIONS,
	INPUT_DEPENDENCY_ACTIONS,
} from '@shared/constants/inputs';
import { RegistrationFormExtendedFields, RegistrationFormStep, Schema } from '@shared/models/registration-form.model';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ALPHA_NUM_DASH_REGEX, ALPHA_NUM_REGEX, NAME_REGEX } from '@shared/constants/regex';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Profile } from '@shared/models/profile.model';
import { USER_TYPES } from '@shared/constants/users';
import { NOW } from '@shared/constants/general';
import { PipeUtilsSchema, ProfileSchemaBuilderCustomViewFields } from '@shared/models/profile-schema-builder.model';
import { isNotNullable } from '@shared/utilities/object';
import { decodeHtmlEntities } from '@shared/utilities/string';
@Injectable({
	providedIn: 'root',
})
export class ProfileSchemaService {
	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	schema: Schema[] = [];
	generateCustomViewInputsFromExtendedFieldsForSection({
		extendedFields,
		pipeUtils,
	}: {
		extendedFields?: DynamicInput[];
		pipeUtils?: PipeUtilsSchema;
	}): ProfileSchemaBuilderCustomViewFields[] {
		const customViewItems = extendedFields?.map(({ label, key, type }) => {
			return {
				title: label,
				fields: [key],
				formatterKey: pipeUtils?.[type] ? `${type}` : 'text',
				type,
			};
		});
		return customViewItems || [];
	}
	private getRegistrationFormFields({
		registrationForm,
	}: {
		registrationForm: RegistrationFormStep[];
	}): Map<string, DynamicInput> {
		const fieldsMap = new Map<string, DynamicInput>();
		if (!registrationForm) {
			return fieldsMap;
		}

		const extractFields = ({ fields, parentKey }: { fields: DynamicInput[]; parentKey?: string }) => {
			fields.forEach(field => {
				const mapKey = parentKey ? `${parentKey}.${field.key}` : field.key;
				if (field.key) {
					fieldsMap.set(mapKey, field);
				}
				if (field.children?.length) {
					extractFields({ fields: field.children, parentKey: field.key });
				}
			});
		};

		registrationForm?.forEach(({ sections }) => {
			sections?.forEach(({ fields }) => {
				if (fields) {
					extractFields({ fields });
				}
			});
		});

		return fieldsMap;
	}
	getProfileSchema(
		{
			isHiringProcessProfile,
			profileData,
			extendedFields,
			pipeUtils,
		}: {
			isHiringProcessProfile: boolean;
			profileData?: Profile;
			extendedFields?: RegistrationFormExtendedFields;
			pipeUtils?: PipeUtilsSchema;
		} = {
			isHiringProcessProfile: false,
		},
	): Schema[] {
		const workExperienceEndDateInputGeneratedId = 'end_date';
		const { default_currency_obj, enable_automatic_years_of_experience_calculation } =
			this.websiteSettingsService.getWebsiteSettings() || {};
		const { expected_monthly_salary_to_sys_currency, preferred_currency, registration_form } = profileData || {};
		const canSeeConvertedCurrency =
			this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER &&
			expected_monthly_salary_to_sys_currency &&
			preferred_currency?.abbreviation !== default_currency_obj?.abbreviation;
		const registrationFormFields = this.getRegistrationFormFields({
			registrationForm: registration_form?.steps || [],
		});

		const addHintToSchema = ({ fields, parentKey }: { fields: DynamicInput[]; parentKey?: string }) => {
			fields?.forEach(field => {
				const mapKey = parentKey ? `${parentKey}.${field.key}` : field.key;
				const regField = registrationFormFields.get(mapKey);
				if (regField?.config?.hint?.name) {
					field.config = {
						...field.config,
						hint: regField.config.hint,
					};
				}
				if (field.children?.length) {
					addHintToSchema({ fields: field.children, parentKey: field.key });
				}
			});
		};

		const summaryFields: DynamicInput[] = [
			{
				key: 'summary',
				label: 'job_seeker.summary',
				type: INPUT_BUILDER_TYPES.FREE_TEXT,
				formatterKey: 'text',
				schemaConfig: {
					fullWidth: true,
					hideSubTitle: true,
				},
				config: {
					rows: 7,
					autoResize: true,
					maxRows: 20,
				},
			},
		];
		if (isHiringProcessProfile) {
			summaryFields.push({
				key: 'profile_video',
				label: '',
				type: INPUT_BUILDER_TYPES.FREE_TEXT,
				schemaConfig: {
					hideSubTitle: true,
				},
			});
		}
		const schema: Schema[] = [
			{
				title: 'job_seeker.professional_experience',
				editModalButtonType: 'section',
				fields: [
					{
						key: 'sector_experience',
						value: '',
						label: 'job_seeker.sector_experience',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: true,
						},
						dropdown_values_key: DROPDOWN_VALUES.SECTORS,
						dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						formatterKey: 'text',
					},
					{
						key: 'functional_area',
						value: '',
						label: 'job_seeker.functional_area',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: true,
						},
						dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
						formatterKey: 'text',
					},

					{
						key: 'years_of_experience',
						value: '',
						label: 'job_seeker.years_of_experience_v1',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						validations: {
							exists: true,
							min: 0,
							isFloat: true,
						},
						formatterKey: 'text',
						config: {
							isReadOnly: enable_automatic_years_of_experience_calculation,
							...(enable_automatic_years_of_experience_calculation && {
								custom_hint: 'job_seeker.years_of_experience_hint',
							}),
						},
					},

					{
						key: 'job_by_title',
						value: '',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						label: 'job_seeker.job_by_title',
						placeholder: 'job_seeker.enter_job_title',
						config: {
							custom_hint: 'job_seeker.job_by_title_hint',
						},
						validations: {
							exists: true,
							pattern: ALPHA_NUM_DASH_REGEX,
							min: 4,
							max: 100,
						},
					},
					{
						key: 'experience_level',
						value: '',
						label: 'job_seeker.experience_level',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: true,
						},
						dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVELS,
						formatterKey: 'text',
					},
					{
						key: 'highest_education',
						value: '',
						label: 'job_seeker.highest_education',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: true,
						},
						dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
						formatterKey: 'text',
					},
					{
						key: 'current_job_type',
						value: '',
						label: 'job_seeker.current_job_type',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: true,
						},
						dropdown_values_key: DROPDOWN_VALUES.JOB_TYPES,
						formatterKey: 'text',
					},
					{
						key: 'preferred_currency',
						value: '',
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						label: 'job_seeker.preferred_currency',
						dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
						formatterKey: 'text',
						validations: {
							exists: true,
						},
					},
					{
						key: 'last_month_salary',
						value: '',
						label: 'job_seeker.last_month_salary',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						validations: {
							exists: true,
							min: 0,
							max: 9999999999,
						},
						formatterKey: 'text',
					},
					{
						key: 'expected_monthly_salary',
						value: '',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						label: 'job_seeker.expected_monthly_salary',
						currency: profileData?.preferred_currency?.abbreviation
							? decodeHtmlEntities({ str: profileData.preferred_currency.abbreviation })
							: undefined,

						seconderyInputs: canSeeConvertedCurrency
							? [
									{
										key: 'expected_monthly_salary_to_sys_currency',
										value: '',
										subLabel: default_currency_obj?.abbreviation,
										type: INPUT_BUILDER_TYPES.TEXT_INPUT,
										config: { isConvertedCurrency: true },
										label: 'job_seeker.expected_monthly_salary',
										formatterKey: 'salary',
									},
							  ]
							: [],
						validations: {
							exists: true,
							min: 0,
							max: 9999999999,
						},
						formatterKey: canSeeConvertedCurrency ? 'salary' : 'text',
					},
					{
						key: 'notice_period',
						value: '',
						label: 'job_seeker.notice_period',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: true,
						},
						dropdown_values_key: DROPDOWN_VALUES.NOTICE_PERIODS,
						formatterKey: 'text',
					},
					...(this.currentUserService.isSuperAdmin() || this.currentUserService.isRecruiter()
						? [
								{
									key: 'expected_monthly_salary_percentage_range',
									value: '',
									label: 'job_seeker.expected_monthly_salary_percentage_range',
									options: [],
									type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
									validations: {
										exists: true,
									},
									dropdown_values_key: DROPDOWN_VALUES.EXPECTED_MONTHLY_SALARY_PERCENTAGE_RANGES,
									dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
									formatterKey: 'text',
								},
						  ]
						: []),
				],
				apiCallKey: 'professionalInformation',
			},
			{
				title: 'job_seeker.personal_information',
				editModalButtonType: 'section',
				fields: [
					{
						key: 'nationality',
						value: '',
						label: 'job_seeker.nationality',
						options: [],
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: true,
						},
						dropdown_values_key: DROPDOWN_VALUES.NATIONALITIES,
						formatterKey: 'text',
					},
					{
						key: 'marital_status',
						value: '',
						label: 'job_seeker.marital_status',
						options: [],
						validations: {
							exists: true,
						},
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						dropdown_values_key: DROPDOWN_VALUES.MARITAL_STATUSES,
						formatterKey: 'text',
					},
					{
						key: 'gender',
						value: '',
						label: 'job_seeker.gender',
						options: [],
						validations: {
							exists: true,
						},
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						dropdown_values_key: DROPDOWN_VALUES.GENDERS,
						formatterKey: 'text',
					},
					{
						key: 'visa_status',
						value: '',
						label: 'job_seeker.visa_status',
						options: [],
						validations: {
							exists: true,
						},
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						dropdown_values_key: DROPDOWN_VALUES.VISA_STATUSES,
						formatterKey: 'text',
					},
					{
						key: 'residency_id',
						value: '',
						label: 'job_seeker.residency_id_new',
						validations: {
							exists: true,
						},
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['show_residency_id'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
					},
					{
						key: 'date_of_birth',
						label: 'job_seeker.date_of_birth',
						value: '',
						validations: {
							exists: true,
							max: generateDateObject(new Date()),
						},
						type: INPUT_BUILDER_TYPES.DATE,
						formatterKey: 'date',
					},
					{
						key: 'home_address',
						value: '',
						label: 'job_seeker.home_address',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
					},
					{
						key: 'driving_license',
						value: false,
						type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
						label: 'job_seeker.driving_license',
						config: {
							classes: 'mt-2',
						},
						options: [
							{ _id: 'true', option: 'true', label: 'fields_list.true' },
							{ _id: 'false', option: 'false', label: 'fields_list.false' },
						],
						formatterKey: 'booleanType',
					},
					{
						key: 'country_of_issue',
						label: 'job_seeker.country_of_issue',
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
						dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						multiple: true,
						formatterKey: 'text',
					},
					{
						key: 'employee_email',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						label: 'job_seeker.second_email',
						formatterKey: 'text',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						key: 'middle_name',
						label: 'job_seeker.middle_name',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
						config: {
							custom_hint: 'job_seeker.name_hint',
						},
						validations: { pattern: NAME_REGEX, min: 2, max: 50 },
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						key: 'first_name',
						label: 'job_seeker.first_name',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
					},
					{
						key: 'last_name',
						label: 'job_seeker.last_name',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
					},
					{
						key: 'email',
						label: 'job_seeker.email',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
					},
					{
						key: 'profile_picture',
						label: 'job_seeker.profile_picture',
						type: INPUT_BUILDER_TYPES.UPLOAD,
						formatterKey: 'text',
					},
					{
						key: 'profile_video',
						label: 'job_seeker.thirty_second_upload_video',
						type: INPUT_BUILDER_TYPES.UPLOAD,
						formatterKey: 'text',
					},
					{
						key: 'cv',
						label: 'job_seeker.cv_new',
						type: INPUT_BUILDER_TYPES.UPLOAD,
						formatterKey: 'text',
					},
					{
						key: 'mobile_number',
						label: 'job_seeker.mobile_number',
						type: INPUT_BUILDER_TYPES.PHONE,
						formatterKey: 'text',
					},
					{
						key: 'grandfather_name',
						label: 'job_seeker.grandfather_name',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
					},
					{
						key: 'employee_id',
						label: 'job_seeker.employee_id',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
					},

					{
						key: 'current_country_of_residence',
						label: 'job_seeker.country',
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						formatterKey: 'text',
					},
					{
						key: 'current_city_of_residence',
						label: 'job_seeker.city',
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						formatterKey: 'text',
					},
					{
						key: 'second_nationality',
						label: 'job_seeker.second_nationality',
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
						validations: {
							exists: false,
						},
						options: [],
						dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
						dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
						formatterKey: 'text',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						key: 'home_number',
						label: 'job_seeker.home_number',
						type: INPUT_BUILDER_TYPES.PHONE,
						formatterKey: 'text',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						key: 'national_security_id',
						label: 'job_seeker.national_security_id',
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						formatterKey: 'text',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database', 'show_national_security_id'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						key: 'joining_date',
						label: 'job_seeker.joining_date',
						type: INPUT_BUILDER_TYPES.DATE,
						formatterKey: 'date',
						config: {
							defaultEmpty: true,
						},
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						key: 'languages',
						label: 'languages',
						is_card: true,
						multiple: true,
						type: 'composite',
						config: {
							translationsPrefix: 'fields_list',
						},
						formatterKey: 'language',
						children: [
							{
								type: 'dropdown_values',
								key: 'language',
								label: 'language',
								options: [],
								validations: {
									exists: true,
								},
								dropdown_values_key: 'languages',
								dependency: [],
								config: {
									translationsPrefix: 'fields_list',
									isFlat: true,
									hideTopLabel: true,
								},
							},
							{
								type: 'dropdown_list',
								key: 'level',
								label: 'level',
								options: [
									{
										_id: 'beginner',
										option: 'beginner',
									},
									{
										_id: 'intermediate',
										option: 'intermediate',
									},
									{
										_id: 'expert',
										option: 'expert',
									},
								],
								validations: {
									exists: true,
								},
								config: {
									hideTopLabel: true,
									enum: true,
									isFlat: true,
									translationsPrefix: 'fields_list',
								},
								dependency: [],
							},
						],
					},
				],
				apiCallKey: 'personalInformation',
			},
			{
				title: 'job_seeker.work_experiences',
				section: 'work_experiences',
				editModalButtonType: 'section',
				fields: [
					{
						key: 'work_experiences',
						label: 'work_experiences',
						type: 'composite',
						multiple: true,
						children: [
							{
								key: 'company',
								label: 'job_seeker.company',
								type: INPUT_BUILDER_TYPES.TEXT_INPUT,
								formatterKey: 'text',
								validations: {
									exists: true,
									pattern: ALPHA_NUM_REGEX,
									min: 3,
									max: 100,
								},
								config: {
									custom_hint: 'job_seeker.company_hint',
								},
							},
							{
								key: 'job',
								label: 'job_seeker.job_title',
								type: INPUT_BUILDER_TYPES.TEXT_INPUT,
								formatterKey: 'text',
								validations: {
									exists: true,
									pattern: ALPHA_NUM_REGEX,
									min: 4,
									max: 100,
								},
								config: {
									custom_hint: 'job_seeker.job_hint',
								},
							},
							{
								key: 'sector',
								label: 'job_seeker.sector',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.SECTORS,
								formatterKey: 'text',
								validations: {
									exists: true,
								},
							},
							{
								key: 'country',
								label: 'job_seeker.country',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
								formatterKey: 'text',
								validations: {
									exists: true,
								},
							},
							{
								key: 'city',
								label: 'job_seeker.city',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.CITIES,
								formatterKey: 'text',
								validations: {
									exists: true,
								},
							},
							{
								key: 'start_date',
								label: 'job_seeker.start_date',
								type: INPUT_BUILDER_TYPES.DATE,
								formatterKey: 'date',
								validations: {
									exists: true,
									max_date: 'now',
								},
								config: {
									is_birth_date: true,
								},
							},
							{
								_id: workExperienceEndDateInputGeneratedId,
								key: 'end_date',
								label: 'job_seeker.end_date',
								type: INPUT_BUILDER_TYPES.DATE,
								formatterKey: 'date',
								validations: {
									exists: true,
									max_date: 'now',
								},
								config: {
									is_birth_date: true,
								},
							},
							{
								key: 'currently_working',
								label: 'job_seeker.currently_working_v1',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								value: 'false',
								validations: {
									exists: true,
									isFloat: false,
									isEmail: false,
									isBoolean: true,
								},
								options: [
									{ _id: 'true', option: 'true', label: 'fields_list.true' },
									{ _id: 'false', option: 'false', label: 'fields_list.false' },
								],
								formatterKey: 'booleanType',
								dependency: [
									{
										condition: INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL,
										affected_field: workExperienceEndDateInputGeneratedId,
										affected_field_value: null,
										affecting_field_value: ['true'],
										other_field_to_be_equaled: null,
										action: INPUT_DEPENDENCY_ACTIONS.HIDE,
									},
								],
							},
							{
								key: 'default',
								label: 'job_seeker.default',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								value: false,
								config: {
									isSwitch: true,
								},
								options: [
									{ _id: 'true', option: 'true', label: 'fields_list.true' },
									{ _id: 'false', option: 'false', label: 'fields_list.false' },
								],
								formatterKey: 'booleanType',
							},
							{
								key: 'roles_and_responsibilities',
								label: 'job_seeker.roles_and_responsibilities',
								type: INPUT_BUILDER_TYPES.FREE_TEXT,
								schemaConfig: {
									fullWidth: true,
								},
								validations: {
									exists: true,
								},
							},
							{
								key: 'project_field',
								label: 'job_seeker.project_field',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								validations: {
									exists: false,
								},
								options: [],
								formatterKey: 'text',
								dropdown_values_key: DROPDOWN_VALUES.PROJECT_FIELD,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
								schemaConfig: {
									dependsOnWebsiteSettingKeys: ['internal_database'],
									fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
								},
							},
							{
								key: 'project_sub_field',
								label: 'job_seeker.project_subfield',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								validations: {
									exists: false,
								},
								options: [],
								formatterKey: 'text',

								dropdown_values_key: DROPDOWN_VALUES.PROJECT_SUBFIELD,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
								schemaConfig: {
									dependsOnWebsiteSettingKeys: ['internal_database'],
									fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
								},
							},
							{
								key: 'project_product',
								label: 'job_seeker.project_product',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								validations: {
									exists: false,
								},
								formatterKey: 'text',

								options: [],
								dropdown_values_key: DROPDOWN_VALUES.PRODUCT,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
								schemaConfig: {
									dependsOnWebsiteSettingKeys: ['internal_database'],
									fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
								},
							},
							{
								key: 'remark',
								label: 'job_seeker.remark',
								type: INPUT_BUILDER_TYPES.FREE_TEXT,
								validations: {
									exists: false,
								},
								formatterKey: 'text',
								schemaConfig: {
									dependsOnWebsiteSettingKeys: ['internal_database'],
									fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
									fullWidth: true,
								},
							},
						],
					},
				],
				customView: {
					mainTitle: { title: 'job', formatterKey: 'text' },
					fields: [
						{ fields: ['company'], formatterKey: 'text' },
						{ fields: ['sector'], formatterKey: 'text' },
						{
							fields: ['country', 'city'],
							separator: 'others.comma_v4',
							withSpacing: 'mr-1',
							formatterKey: 'text',
						},
						{
							fields: ['start_date', 'end_date'],
							separator: '-',
							withSpacing: 'mx-1',
							formatterKey: 'date',
						},
						{
							fields: ['currently_working'],
							title: 'job_seeker.currently_working',
							formatterKey: 'booleanType',
						},
						{
							fields: ['default'],
							title: 'job_seeker.default',
							formatterKey: 'booleanType',
						},
						{
							fields: ['roles_and_responsibilities'],
							formatterKey: 'rolesAndResponsibilities',
							isList: true,
						},
						...this.generateCustomViewInputsFromExtendedFieldsForSection({
							extendedFields: extendedFields?.work_experiences,
							pipeUtils,
						}),
					],
				},
				apiCallKey: 'workExperiences',
			},
			{
				title: 'job_seeker.summary',
				editModalButtonType: 'section',

				fullWidth: true,
				apiCallKey: 'summary',
				fields: summaryFields,
			},
			{
				...this.getEducationInformationSchema(),
				customView: {
					mainTitle: {
						title: 'university_or_school',
						formatterKey: 'text',
					},
					fields: [
						{
							fields: ['currently_studying'],
							title: 'job_seeker.currently_studying',
							formatterKey: 'booleanType',
						},
						{
							fields: ['start_date', 'end_date'],
							separator: '-',
							withSpacing: 'mx-2',
							formatterKey: 'date',
						},
						{
							title: 'job_seeker.grading_system',
							fields: ['grade', 'grading_system'],
							separator: '/',
							formatterKey: 'text',
						},
						{
							fields: ['educational_qualification'],
							formatterKey: 'text',
						},
						{ fields: ['field_of_study'], formatterKey: 'text' },
						{
							fields: ['city', 'country'],
							separator: 'others.comma_v4',
							withSpacing: 'mr-1',
							formatterKey: 'text',
						},
						...this.generateCustomViewInputsFromExtendedFieldsForSection({
							extendedFields: extendedFields?.education_information,
							pipeUtils,
						}),
					],
				},
			},
			{
				title: 'job_seeker.certificates',
				section: 'certificates',
				editModalButtonType: 'section',

				fields: [
					{
						key: 'certificates',
						label: 'Certificates',
						type: 'composite',
						multiple: true,
						children: [
							{
								key: 'certificate',
								type: INPUT_BUILDER_TYPES.TEXT_INPUT,
								label: 'fields_list.Certificate',
								validations: { exists: true },
							},
							{
								key: 'institute_name',
								type: INPUT_BUILDER_TYPES.TEXT_INPUT,
								label: 'job_seeker.institute_name',
								validations: { exists: true },
							},
							{
								key: 'start_date',
								label: 'job_seeker.start_date_certificate',
								value: '',
								type: 'date',
								validations: {
									exists: true,
									max_date: NOW,
								},
							},
							{
								key: 'end_date',
								label: 'job_seeker.end_date_certificate',
								value: '',
								type: INPUT_BUILDER_TYPES.DATE,
							},
							{
								key: 'document',
								label: 'fields_list.Document',
								value: '',
								type: INPUT_BUILDER_TYPES.UPLOAD,
								config: {
									hideTopLabel: true,
									showPreviewContainer: true,
									accept: '.pdf',
									extensions: PDF_EXTENSIONS,
									icon: 'ri-file-pdf-line',
									fileMaxSize: '3',
								},
								schemaConfig: {
									fullWidth: true,
								},
								validations: { exists: true },
							},
						],
					},
				],
				apiCallKey: 'certificates',
				customView: {
					mainTitle: { title: 'certificate', formatterKey: 'text' },
					fields: [
						{ fields: ['institute_name'], formatterKey: 'text' },
						{
							fields: ['start_date', 'end_date'],
							separator: '-',
							withSpacing: 'mx-1',
							formatterKey: 'date',
						},
						...this.generateCustomViewInputsFromExtendedFieldsForSection({
							extendedFields: extendedFields?.certificates,
							pipeUtils,
						}),
					],
					actionButton: {
						icon: 'ri-eye-line',
						label: 'job_seeker.view_certificate',
						actionKey: 'downloadFile',
					},
				},
			},
			{
				title: 'job_seeker.tags',
				editModalButtonType: 'section',

				section: 'tags',
				fields: [
					{
						key: 'tags',
						label: 'job_seeker.tags_label',
						value: '',
						dataSource: 'tags',
						config: {
							isSearchable: true,
							addTag: true,
							multiple: true,
						},
						type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
						formatterKey: 'text',
						schemaConfig: {
							fullWidth: true,
						},
					},
				],
				apiCallKey: 'tags',
				fullWidth: true,
				modalTitle: 'job_seeker.create_tags',
			},
		];
		schema.forEach(section => addHintToSchema({ fields: section.fields }));
		return schema;
	}

	getEducationInformationSchema(): Schema {
		const educationInformationEndDateInputGeneratedId = 'education_end_date';
		return {
			title: 'job_seeker.education',
			section: 'education_information',
			editModalButtonType: 'section',
			fields: [
				{
					key: 'education_information',
					label: 'education',
					type: 'composite',
					multiple: true,
					children: [
						{
							key: 'country',
							label: 'job_seeker.country',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
							validations: {
								exists: true,
							},
						},
						{
							key: 'city',
							label: 'job_seeker.city',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.CITIES,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
							validations: {
								exists: true,
							},
						},
						{
							key: 'university_or_school',
							label: 'job_seeker.university_or_school',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.UNIVERSITIES,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
							validations: {
								exists: true,
							},
						},
						{
							key: 'field_of_study',
							label: 'job_seeker.field_of_study',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.STUDY_MAJORS,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
							validations: {
								exists: true,
							},
						},
						{
							key: 'educational_qualification',
							label: 'job_seeker.educational_qualification',
							type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
							dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
							dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
							validations: {
								exists: true,
							},
						},
						{
							key: 'grading_system',
							label: 'job_seeker.grading_system',
							type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
							options: GRADES.map(grade => {
								return {
									_id: `${grade}`,
									option: `${grade}`,
								};
							}),
							validations: {
								exists: true,
							},
						},
						{
							key: 'grade',
							label: 'job_seeker.grade',
							type: INPUT_BUILDER_TYPES.TEXT_INPUT,
							validations: {
								isFloat: true,
								exists: true,
							},
						},
						{
							key: 'start_date',
							label: 'job_seeker.start_date_education',
							type: INPUT_BUILDER_TYPES.DATE,
							validations: {
								exists: true,
								max_date: 'now',
							},
							config: {
								is_birth_date: true,
							},
						},
						{
							_id: educationInformationEndDateInputGeneratedId,
							key: 'end_date',
							label: 'job_seeker.end_date_education',
							type: INPUT_BUILDER_TYPES.DATE,
							validations: {
								exists: true,
								max_date: 'now',
							},
							config: {
								is_birth_date: true,
							},
						},
						{
							key: 'currently_studying',
							label: 'job_seeker.currently_studying',
							type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
							validations: {
								exists: true,
								isFloat: false,
								isEmail: false,
								isBoolean: true,
							},
							options: [
								{ _id: 'true', option: 'true', label: 'fields_list.true' },
								{ _id: 'false', option: 'false', label: 'fields_list.false' },
							],
							dependency: [
								{
									condition: INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL,
									affected_field: educationInformationEndDateInputGeneratedId,
									affected_field_value: null,
									affecting_field_value: ['true'],
									other_field_to_be_equaled: null,
									action: INPUT_DEPENDENCY_ACTIONS.HIDE,
								},
							],
						},
					],
				},
			],
			apiCallKey: 'education',
		};
	}

	formatFieldResponse({ formattedResponse, field }: { formattedResponse: any[]; field: any }): void {
		field?.[field?.key]?.forEach((subChild: any, index: number) => {
			Object.entries(subChild)?.forEach(([key, value]: [string, any]) => {
				if (!formattedResponse[index]) {
					formattedResponse[index] = {};
				}
				if (!isNotNullable(value?.[key])) {
					return;
				}
				if (value.type === 'date') {
					formattedResponse[index][key] = yearMonthDay(value?.[key]);
				} else {
					formattedResponse[index][key] = value?.[key];
				}
			});
		});
	}
}
