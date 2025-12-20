import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { EXTENDED_INPUT_BUILDER_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const allJobsSchema: FiltersSchema[] = [
	{
		key: 'location',
		label: 'Location',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'country',
				label: 'Country',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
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
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'org_structure',
				label: 'org_structure',
				placeholder: 'fields_list.org_structure',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				filterConfig: {
					deletedOsptions: [],
					fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
				},
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'experience_level',
				label: 'Experience Level',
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
				key: 'highest_education',
				label: 'Highest Education',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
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
				config: { min: 0, max: 50000, hideTopLabel: true },
				key: 'expected_monthly_salary',
				label: 'expected_monthly_salary',
				options: [],
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		] as DynamicInput[],
	},
];
