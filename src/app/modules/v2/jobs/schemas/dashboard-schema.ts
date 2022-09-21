import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const dashboardSchema: FiltersSchema[] = [
	{
		key: 'dashboard',
		label: 'Dashboard',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'job_type',
				label: 'job_type',
				placeholder: 'fields_list.job_type',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
				},
				key: 'status',
				label: 'status',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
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
			{
				config: {
					hideTopLabel: true,
				},
				key: 'by_user',
				label: 'by_user',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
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
				},
				key: 'city',
				label: 'City',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
				},
				key: 'org_structure',
				label: 'org_structure',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		],
	},
];
