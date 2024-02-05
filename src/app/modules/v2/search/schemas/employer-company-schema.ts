import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const employerCompanySchema: FiltersSchema[] = [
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
				key: 'country',
				label: 'country',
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
				label: 'city',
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
				key: 'sector',
				label: 'sector',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'owner_first_name',
				label: 'owner_first_name',
				placeholder: 'fields_list.owner_first_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'owner_second_name',
				label: 'owner_second_name',
				placeholder: 'fields_list.owner_second_name',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'email',
				label: 'email',
				placeholder: 'fields_list.email',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'cr_number',
				label: 'cr_number',
				placeholder: 'fields_list.cr_number',
				options: [],
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: [],
				searchable: true,
			},
			{
				config: { hideTopLabel: true },
				key: 'registered_date',
				label: 'registered_date',
				placeholder: 'fields_list.registered_date',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'activity_status',
				label: 'activity_status',
				placeholder: 'fields_list.activity_status',
				options: [
					{
						_id: '1',
						option: 'active',
						label: 'multi_employer.active',
					},
					{
						_id: '2',
						option: 'inactive',
						label: 'multi_employer.inactive',
					},
				],
				type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
				answer: [],
			},
		] as DynamicInput[],
	},
];
