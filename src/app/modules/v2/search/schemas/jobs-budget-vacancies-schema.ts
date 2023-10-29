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
				dataSource: 'orgStructure',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				schemaConfig: {
					scrollToEndEnabled: true,
				},
			},
			{
				key: 'jobType',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				label: 'vacancy_type',
				answer: ['planned'],
				options: [
					{ _id: 'planned', option: 'man_power_plan.planned' },
					{ _id: 'suggested', option: 'man_power_plan.suggested' },
				],
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
			},
		] as DynamicInput[],
	},
];
