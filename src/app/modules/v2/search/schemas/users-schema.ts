import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { INPUT_BUILDER_TYPES, SEARCH_BAR_FILTER_OPTIONS } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { objectDeepCopy } from '@shared/utilities/object';

export const getUsersSchema = ({
	isGrantedUsersListType = false,
}: {
	isGrantedUsersListType?: boolean;
}): FiltersSchema[] => {
	return [
		{
			key: 'users',
			label: 'users',
			filter_inputs: [
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
						multiple: true,
					},
					schemaConfig: {
						scrollToEndEnabled: true,
					},
					key: 'roles',
					label: 'role',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES_KEYS.USER_ROLE,
					answer: [],
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
						multiple: true,
					},
					schemaConfig: {
						scrollToEndEnabled: true,
					},
					key: 'org_structures',
					label: 'organization_structure',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES_KEYS.ORG_STRUCTURE,
					answer: [],
				},
				...(!isGrantedUsersListType
					? [
							{
								config: {
									hideTopLabel: true,
									isFilterField: true,
									translationsPrefix: 'others',
								},
								key: 'status',
								label: 'status',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								options: objectDeepCopy(SEARCH_BAR_FILTER_OPTIONS).map(({ value }) => {
									return {
										_id: value,
										option: value,
										label: value,
									};
								}),
							},
					  ]
					: []),
			] as DynamicInput[],
		},
	];
};
