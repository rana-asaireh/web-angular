import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const auditLogSchema: FiltersSchema[] = [
	{
		key: 'module',
		label: 'module',
		filter_inputs: [
			{
				config: { hideTopLabel: true, isSearchableByApiDisabled: true },
				key: 'module',
				label: 'module',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				dataSource: 'auditModule',
			},
		],
	},
	{
		key: 'demob_date',
		label: 'Demob Date',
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
];
