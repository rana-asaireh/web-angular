import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const referredCandidatesSchema: FiltersSchema[] = [
	{
		key: 'referred-candidates',
		label: 'Referred Candidates',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'job_title',
				label: 'job_title',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				options: [],
				answer: [],
			},
		] as DynamicInput[],
	},
];
