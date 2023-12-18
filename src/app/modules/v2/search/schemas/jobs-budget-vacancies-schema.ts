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
				config: {
					hideTopLabel: true,
					isFilterField: true,
					vertical: true,
				},
				key: 'joining_month',
				label: 'monthly_joining_date',
				placeholder: 'fields_list.monthly_joining_date',
				options: [
					{
						_id: '1',
						option: 'man_power_plan.months.january',
					},
					{
						_id: '2',
						option: 'man_power_plan.months.february',
					},
					{
						_id: '3',
						option: 'man_power_plan.months.march',
					},
					{
						_id: '4',
						option: 'man_power_plan.months.april',
					},
					{
						_id: '5',
						option: 'man_power_plan.months.may',
					},
					{
						_id: '6',
						option: 'man_power_plan.months.june',
					},
					{
						_id: '7',
						option: 'man_power_plan.months.july',
					},
					{
						_id: '8',
						option: 'man_power_plan.months.august',
					},
					{
						_id: '9',
						option: 'man_power_plan.months.september',
					},
					{
						_id: '10',
						option: 'man_power_plan.months.october',
					},
					{
						_id: '11',
						option: 'man_power_plan.months.november',
					},
					{
						_id: '12',
						option: 'man_power_plan.months.december',
					},
				],
				searchable: true,
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		] as DynamicInput[],
	},
];
