import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const sharedApplicantsSchema: FiltersSchema[] = [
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
		key: 'professional_information',
		label: 'Professional Information',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'company_name',
				label: 'company_name',
				placeholder: 'fields_list.enter_company_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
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
				config: { hideTopLabel: true },
				key: 'grading_system',
				label: 'Grading System',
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
		] as DynamicInput[],
	},

	{
		key: 'grade',
		label: 'Grade',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'education_grade_from',
				label: 'education_grade_from',
				placeholder: 'fields_list.education_grade_from',
				validations: { isFloat: true },
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'education_grade_to',
				label: 'education_grade_to',
				placeholder: 'fields_list.education_grade_to',
				validations: { isFloat: true },
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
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
				placeholder: 'fields_list.name',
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
				placeholder: 'fields_list.Email',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'reference_id_number',
				label: 'reference_id_number',
				placeholder: 'fields_list.reference_id_number',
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
				placeholder: 'fields_list.enter_last_active_in_days',
				options: [],
				validations: { isFloat: true },
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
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
						filterConfig: {
							dependsOnWebsiteSettingKeys: ['show_unconfirmed_candidates'],
							fieldVisibiltyDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						},
					},
				],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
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
