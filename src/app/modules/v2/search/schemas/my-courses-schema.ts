import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const myCoursesSchema: FiltersSchema[] = [
	{
		key: 'location',
		label: 'Location',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					multiple: true,
				},
				key: 'country',
				label: 'Country',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
				},
				key: 'city',
				label: 'City',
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
				},
				key: 'functional_area',
				label: 'functional_area',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		] as DynamicInput[],
	},
];
