import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const jobsBudgetVacanciesSchema: FiltersSchema[] = [
	{
		key: 'status',
		label: 'Status',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'availability_status',
				label: 'status',
				multiple: true,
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
				key: 'org_structure',
				label: 'org_structure',
				placeholder: 'fields_list.org_structure',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
				filterConfig: {
					affectedFiltersToReset: ['org_structure_levels'],
					abilityToShowDeletedItems: true,
					deletedOptions: [],
				},
			},
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				filterConfig: {
					fieldVisibiltyDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
					deletedOptions: [],
					affectedFiltersToReset: ['org_structure_units'],
				},
				key: 'org_structure_levels',
				label: 'org_structure_levels',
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
				filterConfig: {
					fieldVisibiltyDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
					deletedOptions: [],
				},
				key: 'org_structure_units',
				label: 'org_structure_units',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'joining_date_from',
				label: 'joining_date_from',
				placeholder: 'fields_list.joining_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'joining_date_to',
				label: 'joining_date_to',
				placeholder: 'fields_list.joining_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
];
