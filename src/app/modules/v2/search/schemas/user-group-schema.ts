import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const usersGroupSchema: FiltersSchema[] = [
	{
		key: 'groups',
		label: 'groups',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
					multiple: true,
				},
				schemaConfig: {
					scrollToEndEnabled: true,
					params: { fixed: true },
				},
				key: 'roles',
				label: 'role',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES_KEYS.USER_ROLE,
				answer: [],
			},
		],
	},
];
