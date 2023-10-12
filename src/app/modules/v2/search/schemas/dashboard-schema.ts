import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const dashboardSchema: FiltersSchema[] = [
	{
		key: 'date',
		label: 'Date',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'posted_from',
				label: 'from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
				schemaConfig: {},
			},
			{
				config: { hideTopLabel: true },
				key: 'posted_to',
				label: 'to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
				schemaConfig: {},
			},
		] as DynamicInput[],
	},
	{
		key: 'org_structure',
		label: 'org_structure',
		filter_inputs: [
			{
				key: 'recruiter_name',
				label: 'recruiter_name',
				filter_inputs: [
					{
						config: { hideTopLabel: true },
						key: 'recruiter_name',
						label: 'recruiter_name',
						type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
						answer: [],
						schemaConfig: {},
					},
				] as DynamicInput[],
			},
			{
				config: { hideTopLabel: true },
				key: 'org_structure',
				label: 'org_structure',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				dataSource: 'orgStructure',
				schemaConfig: {},
			},
		] as DynamicInput[],
	},
	{
		key: 'country',
		label: 'country',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'country',
				label: 'country',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
				answer: [],
				schemaConfig: {},
			},
		] as DynamicInput[],
	},
	{
		key: 'city',
		label: 'city',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'city',
				label: 'city',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
				answer: [],
				schemaConfig: {},
			},
		] as DynamicInput[],
	},
	{
		key: 'sector',
		label: 'sector',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'sector',
				label: 'sector',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.SECTORS,
				answer: [],
				schemaConfig: {},
			},
		] as DynamicInput[],
	},
	{
		key: 'functional_area',
		label: 'functional_area',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'functional_area',
				label: 'functional_area',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
				answer: [],
				schemaConfig: {},
			},
		] as DynamicInput[],
	},
];
