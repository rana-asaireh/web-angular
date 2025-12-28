import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { DROPDOWN_VALUES, EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const jobsStagesSchema: FiltersSchema[] = [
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
		key: 'matching_score',
		label: 'matching_score',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					translationsPrefix: 'fields_list',
					relatedRangeFilterKey: 'matching_score',
				},
				key: 'limited_alignment',
				label: '',
				options: [
					{
						_id: 'limited_alignment',
						option: 'true',
						label: 'limited_alignment',
					},
				],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['enable_advanced_ai_matching'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
					hidesAndResetsFiltersWhenHasValue: ['matching_score'],
				},
			},
			{
				config: { min: 0, max: 100, hideTopLabel: true },
				key: 'matching_score',
				label: 'matching_score',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['matching_score_enabled'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
		],
		config: { isPanelGroup: true },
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
				config: { hideTopLabel: true },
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
				label: 'currently_monthly_salary',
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
				config: { min: 0, max: 100, hideTopLabel: true },
				key: 'education_grade',
				label: 'education_grading_system_range',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'applications_status',
		label: 'applications_status',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'application_status',
				label: 'stage_status',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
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
				config: { hideTopLabel: true },
				key: 'name',
				label: 'name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'mobile_number',
				label: 'Mobile Number',
				options: [],
				type: INPUT_BUILDER_TYPES.PHONE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'email',
				label: 'Email',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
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
				config: { hideTopLabel: true },
				key: 'last_active',
				label: 'last_active',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'on_hold',
		label: 'on_hold',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'on_hold',
				label: 'on_hold',
				options: [
					{
						_id: '2',
						option: 'true',
						label: 'talent_acquisition.on_hold_status',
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
						_id: '1',
						option: 'active_complete',
						label: 'fields_list.active_complete',
					},
					{
						_id: '2',
						option: 'active_incomplete',
						label: 'fields_list.active_incomplete',
					},
					{
						_id: '3',
						option: 'inactive',
						label: 'fields_list.inactive',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['show_unconfirmed_candidates'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						_id: '4',
						option: 'from_internal_database',
						label: 'fields_list.internal_database',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['internal_database'],
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
					{
						_id: '5',
						option: 'from_internal_data_hub',
						label: 'fields_list.internal_data_hub',
						schemaConfig: {
							dependsOnWebsiteSettingKeys: ['enable_internal_data_hub'],
							fieldVisibiltyDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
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
				config: { hideTopLabel: true },
				key: 'current_project',
				label: 'current_project',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true },
				key: 'latest_position',
				label: 'latest_position',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true },
				key: 'grade',
				label: 'Grade',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true },
				key: 'latest_key_talent',
				label: 'latest_key_talent',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				schemaConfig: {
					dependsOnWebsiteSettingKeys: ['internal_database'],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
				},
			},
			{
				config: { hideTopLabel: true },
				key: 'latest_evaluation_rating',
				label: 'latest_evaluation_rating',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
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
				key: 'referred_by',
				label: 'referred_by',
				options: [],
				dropdown_values_key: DROPDOWN_VALUES.REFERRED_BY,
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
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
