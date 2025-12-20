import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const employerJobsSchema: FiltersSchema[] = [
	{
		key: 'employer_information',
		label: 'Employer information',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'employer',
				label: 'employer',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		],
	},
	{
		key: 'professional_information',
		label: 'Professional Information',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'country',
				label: 'country',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'city',
				label: 'city',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'sector',
				label: 'sector',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'functional_area',
				label: 'functional_area',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'company_name',
				label: 'company_name',
				placeholder: 'fields_list.company_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'published_date',
		label: 'Date Published',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'published_date_from',
				label: 'published_date_from',
				placeholder: 'fields_list.published_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'published_date_to',
				label: 'published_date_to',
				placeholder: 'fields_list.published_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'availability_status',
		label: 'Status',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'availability_status',
				label: 'job_status',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					appendToRelativeWrapper: true,
					dropdownPosition: 'auto',
				},
				key: 'site_manager_approval',
				label: 'site_manager_approval',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		] as DynamicInput[],
	},
];
