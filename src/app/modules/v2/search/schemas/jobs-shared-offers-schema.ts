import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';

export const jobsSharedOffersSchema: FiltersSchema[] = [
	{
		key: 'date',
		label: 'Date',
		filter_inputs: [
			{
				config: { hideTopLabel: true },
				key: 'date_from',
				label: 'date_from',
				placeholder: 'fields_list.date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
			{
				config: { hideTopLabel: true },
				key: 'date_to',
				label: 'date_to',
				placeholder: 'fields_list.date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: [],
			},
		] as DynamicInput[],
	},
	{
		key: 'shared-offers',
		label: 'Shared-Offers',
		filter_inputs: [
			{
				config: {
					checkboxListClasses: 'flex-column filter-style-wrapper',
					cachedOptions: [],
					hideTopLabel: true,
				},
				key: 'job_title',
				label: 'job_title',
				dataSource: 'jobTitle',
				placeholder: 'fields_list.job_title',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
			},
			{
				config: {
					translationsPrefix: 'talent_acquisition',
					hideTopLabel: true,
					isFilterField: true,
				},
				key: 'status',
				label: 'status',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: Object.entries(SHARED_ITEM_STATUS)
					.filter((_: [string, number], value: number) => {
						return value !== SHARED_ITEM_STATUS.WAITING;
					})
					.map(([key, value]: [string, number]) => {
						return {
							_id: `${value}`,
							option: key.toLowerCase(),
						};
					}),
			},
		] as DynamicInput[],
	},
];
