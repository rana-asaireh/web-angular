import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const agenciesSchema: FiltersSchema[] = [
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
		key: 'general_information',
		label: 'General Information',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'agency_name',
				label: 'agency_name',
				placeholder: 'fields_list.agency_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'first_name',
				label: 'first_name',
				placeholder: 'fields_list.first_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'last_name',
				label: 'last_name',
				placeholder: 'fields_list.last_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'phone_number',
				label: 'Mobile Number',
				options: [],
				type: INPUT_BUILDER_TYPES.PHONE,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'email',
				label: 'Email',
				placeholder: 'fields_list.Email',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
		] as DynamicInput[],
	},
];
