import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const jobsInterviewsSchema: FiltersSchema[] = [
	{
		key: 'date',
		label: 'Date',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'date_from',
				label: 'date_from',
				placeholder: 'fields_list.date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'date_to',
				label: 'date_to',
				placeholder: 'fields_list.date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'interviews',
		label: 'Interviews',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					isFilterField: true,
					vertical: true,
				},
				key: 'status',
				label: 'status',
				options: [
					{
						_id: '1',
						label: 'fields_list.completed',
						option: 'completed',
					},
					{
						_id: '2',
						label: 'fields_list.schedualed',
						option: 'scheduled',
					},
				],
				searchable: true,
				type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'job_title',
				label: 'job_title',
				dataSource: 'interviewJobTitle',
				placeholder: 'fields_list.job_title',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				searchable: true,
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'org_structure',
				label: 'org_structure',
				dataSource: 'orgStructure',
				placeholder: 'fields_list.org_structure',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'job_type',
				label: 'job_type',
				placeholder: 'fields_list.job_type',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
		] as DynamicInput[],
	},
];
