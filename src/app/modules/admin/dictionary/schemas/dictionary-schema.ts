import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const dictionarySchema: FiltersSchema[] = [
	{
		key: 'dictionary',
		label: 'dictionary',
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
					dropDownApiSearchDisabled: true,
				},
				key: 'category',
				label: 'category',
				dataSource: 'dictionaryCategory',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		] as DynamicInput[],
	},
];
