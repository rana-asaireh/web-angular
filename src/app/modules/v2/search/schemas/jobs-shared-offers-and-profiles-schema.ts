import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';

export const getJobsSharedOffersOrProfilesSchema = ({
	isSharedProfile = false,
	isSharedWithCandidate = false,
}: {
	isSharedProfile?: boolean;
	isSharedWithCandidate?: boolean;
}): FiltersSchema[] => {
	return [
		{
			key: 'date',
			label: 'Date',
			isDateRangeSchema: true,
			filter_inputs: [
				{
					config: { hideTopLabel: true },
					key: 'date_from',
					label: 'date_from',
					type: INPUT_BUILDER_TYPES.DATE,
					answer: [],
				},
				{
					config: { hideTopLabel: true },
					key: 'date_to',
					label: 'date_to',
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
					schemaConfig: {
						scrollToEndEnabled: true,
					},
					key: 'job_title',
					label: 'job_title',
					dataSource: isSharedProfile ? 'sharedProfilesJobTitles' : 'sharedOffersJobTitles',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
				},
				{
					config: {
						translationsPrefix: 'talent_acquisition',
						hideTopLabel: true,
						isFilterField: true,
						canClearAll: false,
					},
					key: 'status',
					label: 'status',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					options: Object.entries(SHARED_ITEM_STATUS)
						.filter(([_, value]: [string, number]) => {
							if (isSharedWithCandidate && value === SHARED_ITEM_STATUS.EXPIRED) {
								return true;
							}
							if (isSharedProfile) {
								return value !== SHARED_ITEM_STATUS.WAITING;
							}
							return (
								value !== SHARED_ITEM_STATUS.WAITING &&
								value !== SHARED_ITEM_STATUS.SKIPPED &&
								value !== SHARED_ITEM_STATUS.EXPIRED
							);
						})
						.map(([key, value]: [string, number]) => {
							return {
								_id: `${value}`,
								option: key.toLowerCase(),
							};
						}),
				},
				...(isSharedProfile
					? [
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
							},
					  ]
					: []),
			] as DynamicInput[],
		},
	];
};
