import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const pendingSchedulingInterviewsSchema: FiltersSchema[] = [
	{
		key: '',
		label: '',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'job_by_title',
				label: 'job_title',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
					disableAddTag: true,
					isFilterField: true,
				},
				key: 'stages',
				label: 'stage_name',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
		] as DynamicInput[],
	},
];
