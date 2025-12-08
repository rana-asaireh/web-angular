import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const jobsInterviewsSchema: FiltersSchema[] = [
	{
		key: 'date',
		label: 'Date',
		isDateRangeSchema: true,
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'date_from',
				label: 'date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'date_to',
				label: 'date_to',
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
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'job_post',
				label: 'job_title',
				dataSource: 'interviewJobTitle',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'org_structure',
				label: 'org_structure',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES_KEYS.ORG_STRUCTURE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'job_type',
				label: 'job_type',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
		] as DynamicInput[],
	},
];
