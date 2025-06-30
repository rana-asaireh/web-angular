import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { LONG_DEBOUNCE_TIME } from '@shared/constants/general';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const candidateSearchSchema: FiltersSchema[] = [
	{
		key: 'registration_form',
		label: 'Registration Form',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'registration_form',
				label: 'registration_form',
				multiple: true,
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'referred_candidates',
		label: 'Referred Candidates',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'referred_by',
				label: 'referred_by',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['show_referred_candidates_from_candidate_side'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
		] as DynamicInput[],
	},
	{
		key: 'location',
		label: 'Location',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'country',
				label: 'Country',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'city',
				label: 'City',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'professional_information',
		label: 'Professional Information',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'job_by_title',
				label: 'job_title',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'company_name',
				label: 'company_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'sector',
				label: 'sector',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'functional_area',
				label: 'functional_area',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { min: 0, max: 50, hideTopLabel: true },
				key: 'years_of_experience',
				label: 'year_of_experience',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'experience_level',
				label: 'Experience Level',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'current_job_type',
				label: 'current_job_type',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					hideTopLabel: true,
				},
				key: 'candidate_type',
				label: 'candidate_type',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { min: 0, max: 50000, hideTopLabel: true },
				key: 'last_month_salary',
				label: 'last_month_salary',
				options: [],
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: { min: 0, max: 50000, hideTopLabel: true },
				key: 'expected_monthly_salary',
				label: 'expected_monthly_salary',
				options: [],
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'notice_period',
				label: 'notice_period',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'educational_information',
		label: 'Educational Information',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'education',
				label: 'Highest Education',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'university',
				label: 'universities',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'fields_of_study',
				label: 'Field Of Study',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'language',
				label: 'Languages',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					relatedRangeFilterKey: 'education_grade',
					isFilterField: true,
					vertical: true,
				},
				key: 'grading_system',
				label: 'grading_system',
				options: [
					{
						_id: '1',
						option: '4',
						label: '4',
					},
					{
						_id: '2',
						option: '5',
						label: '5',
					},
					{
						_id: '3',
						option: '7',
						label: '7',
					},
					{
						_id: '4',
						option: '100',
						label: '100',
					},
				],
				type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
				answer: [],
			},
			{
				config: {
					min: 0,
					max: 100,
					hideTopLabel: true,
					sliderRangeStep: 0.01,
					withTextInputsRange: true,
					debounceTime: LONG_DEBOUNCE_TIME,
					numberOfAllowedDecimal: 2,
				},
				key: 'education_grade',
				label: 'education_grading_system_range',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'demographically_information',
		label: 'Demographically Information',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'nationality',
				label: 'Nationality',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'visa_status',
				label: 'Visa Status',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'gender',
				label: 'Gender',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { min: 0, max: 100, hideTopLabel: true },
				key: 'age',
				label: 'Age',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'marital_status',
				label: 'Marital Status',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'personal_information',
		label: 'Personal Information',
		filter_inputs: [
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'name',
				label: 'name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'mobile_number',
				label: 'Mobile Number',
				options: [],
				type: INPUT_BUILDER_TYPES.PHONE,
				answer: [],
			},
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'email',
				label: 'Email',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'reference_id_number',
				label: 'reference_id_number',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'other_information',
		label: 'Other Information',
		filter_inputs: [
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'last_active',
				label: 'last_active',
				placeholder: 'fields_list.enter_last_active_in_days',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				validations: { isFloat: true },
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'other_search',
				label: 'other_search',
				options: [
					{
						_id: 'profile_pi',
						label: 'fields_list.profile_pic',
						option: 'profile_pic',
					},
					{
						_id: 'elevator_pitch',
						label: 'fields_list.elevator_pitch',
						option: 'elevator_pitch',
					},
					{
						_id: 'driving_license',
						label: 'fields_list.driving_license',
						option: 'driving_license',
					},
					{
						_id: '4',
						label: 'fields_list.blacklisted',
						option: 'blacklisted',
					},
				],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'status',
		label: 'Status',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'status',
				label: 'status',
				options: [
					{
						_id: 'active_complete',
						option: 'active_complete',
						label: 'fields_list.active_complete',
					},
					{
						_id: 'active_incomplete',
						option: 'active_incomplete',
						label: 'fields_list.active_incomplete',
					},
					{
						_id: 'inactive',
						option: 'inactive',
						label: 'fields_list.inactive',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['show_unconfirmed_candidates'],
						},
					},
					{
						_id: 'from_internal_database',
						option: 'from_internal_database',
						label: 'fields_list.internal_database',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database'],
						},
					},
					{
						_id: 'from_internal_data_hub',
						option: 'from_internal_data_hub',
						label: 'fields_list.internal_data_hub',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['enable_internal_data_hub'],
						},
					},
				],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
				schemaConfig: {
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
		] as DynamicInput[],
	},
	{
		key: 'internal_database',
		label: 'Internal Database',
		filter_inputs: [
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'current_project',
				label: 'current_project',
				placeholder: 'fields_list.current_project',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'latest_position',
				label: 'latest_position',
				placeholder: 'fields_list.latest_position',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true, isFilterField: true },
				key: 'grade',
				label: 'Grade',
				placeholder: 'fields_list.Grade',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true, isFilterField: true, isSearchableByApiDisabled: true },
				key: 'latest_key_talent',
				label: 'latest_key_talent',
				dataSource: 'keyTalent',
				placeholder: 'fields_list.latest_key_talent',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true, isFilterField: true, isSearchableByApiDisabled: true },
				key: 'performance_result',
				label: 'performance_result',
				dataSource: 'evaluationRating',
				placeholder: 'fields_list.latest_evaluation_rating',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { min: 0, max: 50000, hideTopLabel: true },
				key: 'base_salary',
				label: 'base_salary',
				options: [],
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true, isFilterField: true, vertical: true },
				key: 'recommendation',
				label: 'recommendation',
				options: [
					{
						_id: '1',
						label: 'fields_list.yes',
						option: 'yes',
					},
					{
						_id: '2',
						label: 'fields_list.no',
						option: 'no',
					},
				],
				type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
		] as DynamicInput[],
	},
	{
		key: 'demob_date',
		label: 'Demob Date',
		isDateRangeSchema: true,
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'demob_date_from',
				label: 'demob_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true },
				key: 'demob_date_to',
				label: 'demob_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
		] as DynamicInput[],
	},
	{
		key: 'graduation_end_date',
		label: 'Graduation End Date',
		isDateRangeSchema: true,
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'graduation_date_from',
				label: 'graduation_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'graduation_date_to',
				label: 'graduation_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'registration_date',
		label: 'Registration Date',
		isDateRangeSchema: true,
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'registration_date_from',
				label: 'registration_date_from',
				placeholder: 'fields_list.registration_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'registration_date_to',
				label: 'registration_date_to',
				placeholder: 'fields_list.registration_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'performance_measurement',
		label: 'Performance Measurement',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					isFilterField: true,
				},
				key: 'performance_measurement_from',
				label: 'performance_measurement_from',
				placeholder: 'fields_list.performance_measurement_from',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				validations: { isFloat: true },
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database', 'performance_measurement_enabled'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: {
					hideTopLabel: true,
					isFilterField: true,
				},
				key: 'performance_measurement_to',
				label: 'performance_measurement_to',
				placeholder: 'fields_list.performance_measurement_to',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				validations: { isFloat: true },
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database', 'performance_measurement_enabled'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
		] as DynamicInput[],
	},
	{
		key: 'agencies',
		label: 'Agencies',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'agency',
				label: 'agencies',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
];
