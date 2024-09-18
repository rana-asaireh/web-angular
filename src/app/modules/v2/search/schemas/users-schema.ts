import { INPUT_BUILDER_TYPES, SEARCH_BAR_FILTER_OPTIONS_V2 } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const usersSchema: FiltersSchema[] = [
	{
		key: 'users',
		label: 'users',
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
				},
				key: 'roles',
				label: 'role',
				dataSource: 'userRole',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
					multiple: true,
				},
				schemaConfig: {
					scrollToEndEnabled: true,
				},
				key: 'org_structures',
				label: 'organization_structure',
				dataSource: 'orgStructure',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					isFilterField: true,
					translationsPrefix: 'others',
				},
				key: 'status',
				label: 'status',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: SEARCH_BAR_FILTER_OPTIONS_V2.map(({ value }) => {
					return {
						_id: value,
						option: value,
						label: value,
					};
				}),
			},
		] as DynamicInput[],
	},
];
