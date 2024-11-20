import { MAX_SALARY_RANGE_VALUE } from '@shared/constants/general';
import { EXTENDED_INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const salaryRangeSchema: FiltersSchema[] = [
	{
		key: 'salary-range',
		label: 'salary-range',
		filter_inputs: [
			{
				config: { min: 0, max: MAX_SALARY_RANGE_VALUE, hideTopLabel: true },
				key: 'range',
				label: 'salary_range',
				type: EXTENDED_INPUT_BUILDER_TYPES.SLIDER,
				answer: [],
			},
		] as DynamicInput[],
	},
];
