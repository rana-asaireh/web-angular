import { AUDIT_ACTION_TYPE } from '@shared/constants/audit';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { NOW } from '@shared/constants/general';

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
		isDateRangeSchema: true,
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				validations: { max_date: NOW },
				key: 'date_from',
				label: 'date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				validations: { max_date: NOW },
				key: 'date_to',
				label: 'date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'action_type',
		label: 'action_type',
		filter_inputs: [
			{
				config: { hideTopLabel: true, translationsPrefix: 'audit_log' },
				key: 'action_type',
				label: 'action_type',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				options: Object.values(AUDIT_ACTION_TYPE).map((actionType: string) => {
					return {
						_id: actionType,
						option: actionType,
					};
				}),
			},
		],
	},
];
