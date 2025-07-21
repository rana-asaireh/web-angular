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
				dataSource: 'userRole',

				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		],
	},
];
