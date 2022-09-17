import { DROPDOWN_VALUES, EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
//import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const candidateSearchSchema: FiltersSchema[] = [
	{
		title: 'registration_form',
		key: 'registration_form',
		label: 'Registration Form',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'registration_form',
				label: 'Registration Form',
				multiple: true,
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		title: 'location',
		key: 'location',
		label: 'Location',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'country',
				label: 'Country',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'city',
				label: 'City',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		],
	},
	{
		title: 'professional_information',
		key: 'professional_information',
		label: 'Professional Information',
		filter_inputs: [
			{
				config: { show_filter_as: 'text_input' },
				key: 'company_name',
				label: 'Company Name',
				placeholder: 'Enter Company Name',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: DROPDOWN_VALUES.SECTORS,
				label: 'Sector',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'functional_areas',
				label: 'Functional Area',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: EXTENDED_INPUT_BUILDER_TYPES.SLIDER, min: 0, max: 100 },
				key: 'years_of_experience',
				label: 'Years Of Experience',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'experience_levels',
				label: 'Experience Level',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'current_job_type',
				label: 'Current Job Type',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: EXTENDED_INPUT_BUILDER_TYPES.SLIDER, min: 0, max: 50000 },
				key: 'currently_monthly_salary',
				label: 'Currently Monthly Salary',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: { show_filter_as: EXTENDED_INPUT_BUILDER_TYPES.SLIDER, min: 0, max: 50000 },
				key: 'expected_monthly_salary',
				label: 'Expected Monthly Salary',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'notice_period',
				label: 'Notice Period',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		],
	},
	{
		title: 'educational_information',
		key: 'educational_information',
		label: 'Educational Information',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'education',
				label: 'Highest Education',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'fields_of_study',
				label: 'Field Of Study',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'languages',
				label: 'Languages',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.SINGLE_CHOICES },
				key: 'grading_system',
				label: 'Grading System',
				options: [
					{
						_id: 1,
						key: '4',
						value: '4',
						option: '4',
						label: '4',
					},
					{
						_id: 2,
						key: '5',
						value: '5',
						option: '5',
						label: '5',
					},
					{
						_id: 3,
						key: '7',
						value: '7',
						option: '7',
						label: '7',
					},
					{
						_id: 4,
						key: '100',
						value: '100',
						option: '100',
						label: '100',
					},
				], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
				answer: [],
			},
			// [
			// 	{
			// 		config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
			// 		key: 'education_grade_from',
			// 		label: 'From',
			// 		validations: { isFloat: true },
			// 		options: [],
			// 		type: CONTROLLER_TYPES.COUNTER,
			// 		answer: []
			// 	},
			// 	{
			// 		config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
			// 		key: 'education_grade_to',
			// 		label: 'To',
			// 		validations: { isFloat: true },
			// 		options: [],
			// 		type: CONTROLLER_TYPES.COUNTER,
			// 		answer: []
			// 	},
			// ],
		],
	},
	{
		title: 'demographically_information',
		key: 'demographically_information',
		label: 'Demographically Information',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'nationalities',
				label: 'Nationality',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'visa_statuses',
				label: 'Visa Status',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'gender',
				label: 'Gender',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { show_filter_as: EXTENDED_INPUT_BUILDER_TYPES.SLIDER, min: 0, max: 100 },
				key: 'age',
				label: 'Age',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'marital_statuses',
				label: 'Marital Status',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		],
	},
	{
		title: 'personal_information',
		key: 'personal_information',
		label: 'Personal Information',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
				key: 'name',
				label: 'Name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.PHONE },
				key: 'mobile_number',
				label: 'Mobile Number',
				options: [],
				type: INPUT_BUILDER_TYPES.PHONE,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
				key: 'email',
				label: 'Email',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
				key: 'reference_id_number',
				label: 'Reference Id Number',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
		],
	},
	{
		title: 'other_information',
		key: 'other_information',
		label: 'Other Information',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.FREE_TEXT },
				key: 'last_active',
				label: 'Last Active',
				placeholder: 'Enter last active in days',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
		],
	},
	{
		title: 'status',
		key: 'status',
		label: 'Status',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'status',
				label: 'Status',
				options: [
					{
						_id: 1,
						option: 'active_complete',
						key: 'active_complete',
						label: 'Active - Complete',
						count: 0,
					},
					{
						_id: 2,
						option: 'active_incomplete',
						key: 'active_incomplete',
						label: 'Active - InComplete',
						count: 0,
					},
					{
						_id: 3,
						option: 'inactive',
						key: 'inactive',
						label: 'Inactive',
						subLabel: 0,
					},
					{
						_id: 4,
						option: 'from_internal_database',
						key: 'from_internal_database',
						label: 'Internal Database',
						subLabel: 0,
					},
				], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		],
	},
	{
		title: 'internal_database',
		key: 'internal_database',
		label: 'Internal Database',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
				key: 'current_project',
				label: 'Current Project',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
				key: 'latest_position',
				label: 'Latest Position',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
				key: 'grade',
				label: 'Grade',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.DROPDOWN_LIST },
				key: 'latest_key_talent',
				label: 'Latest Key Talent',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.DROPDOWN_LIST },
				key: 'latest_evaluation_rating',
				label: 'Latest Evaluation Rating',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: { show_filter_as: EXTENDED_INPUT_BUILDER_TYPES.SLIDER, min: 0, max: 50000 },
				key: 'base_salary',
				label: 'Base Salary',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.SINGLE_CHOICES },
				key: 'recommendation',
				label: 'Recommendation',
				options: [
					{
						_id: 1,
						label: 'Yes',
						key: 'yes',
						option: 'yes',
						count: 0,
					},
					{
						_id: 2,
						label: 'No',
						key: 'no',
						option: 'no',
						count: 0,
					},
				], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
			},
			{
				title: 'demob_date',
				key: 'demob_date',
				label: 'Demob Date',
				filter_inputs: [
					{
						config: { show_filter_as: INPUT_BUILDER_TYPES.DATE },
						key: 'from',
						label: 'From',
						options: [], // aggregations[countries].map() maybe come from api or static
						type: INPUT_BUILDER_TYPES.DATE,
						answer: [],
					},
					{
						config: { show_filter_as: INPUT_BUILDER_TYPES.DATE },
						key: 'to',
						label: 'To',
						options: [], // aggregations[countries].map() maybe come from api or static
						type: INPUT_BUILDER_TYPES.DATE,
						answer: [],
					},
				],
			},
			{
				title: 'performance_measurement',
				key: 'performance_measurement',
				label: 'Performance Measurement',
				filter_inputs: [
					{
						config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
						key: 'from',
						label: 'From',
						options: [],
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						answer: [],
					},
					{
						config: { show_filter_as: INPUT_BUILDER_TYPES.TEXT_INPUT },
						key: 'to',
						label: 'To',
						options: [],
						type: INPUT_BUILDER_TYPES.TEXT_INPUT,
						answer: [],
					},
				],
			},
		],
	},
	{
		title: 'agencies',
		key: 'agencies',
		label: 'Agencies',
		filter_inputs: [
			{
				config: { show_filter_as: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES },
				key: 'agency',
				label: 'Agencies',
				options: [], // aggregations[countries].map() maybe come from api or static
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
		],
	},
];
