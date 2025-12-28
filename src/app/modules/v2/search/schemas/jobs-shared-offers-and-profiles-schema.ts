import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { SHARED_ITEM_STATUS, OFFER_APPROVAL_STATUS } from '@shared/constants/general';
import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';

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
					options: Object.entries(OFFER_APPROVAL_STATUS)
						.filter(([_, value]: [string, number]) => {
							if (isSharedProfile) {
								const excludedForShared = [
									OFFER_APPROVAL_STATUS.WAITING,
									OFFER_APPROVAL_STATUS.EXPIRED,
									OFFER_APPROVAL_STATUS.APPROVED,
								];
								return !excludedForShared.includes(value);
							}

							const exclude = [SHARED_ITEM_STATUS.WAITING, SHARED_ITEM_STATUS.SKIPPED];
							if (isSharedWithCandidate) {
								exclude.push(OFFER_APPROVAL_STATUS.ACCEPTED);
							}
							return !exclude.includes(value);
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
								options: [],
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES_KEYS.ORG_STRUCTURE,
								answer: [],
							},
					  ]
					: []),
			] as DynamicInput[],
		},
	];
};
