import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';

export const getJobsBudgetVacanciesApprovalSchema = (): FiltersSchema[] => {
	return [
		{
			key: 'status',
			label: '',
			filter_inputs: [
				{
					config: {
						hideTopLabel: true,
						multiple: true,
						disableAddTag: true,
						isFilterField: true,
					},
					key: 'sector',
					label: 'sector',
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
					key: 'functional_area',
					label: 'functional_area',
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
					key: 'job_type',
					label: 'job_type',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {
						affectedFiltersToReset: ['contract_period'],
					},
				},
				{
					config: { hideTopLabel: true, multiple: true },
					key: 'job_post',
					label: 'job_title',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES_KEYS.JOB_POST,
					searchable: true,
					schemaConfig: {
						customDropdownSearchKey: 'title',
						includeUrlQueryParams: true,
						defaultParams: {
							vacancy_approval: true,
						},
					},
					options: [],
					answer: [],
				},
				{
					config: {
						hideTopLabel: true,
						multiple: true,
						disableAddTag: true,
						isFilterField: true,
					},
					schemaConfig: {
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
					},
					key: 'contract_period',
					label: 'contract_periods',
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
					key: 'by_user',
					label: 'by_users',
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
					key: 'org_structure',
					label: 'org_structure',
					placeholder: 'fields_list.org_structure',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {
						affectedFiltersToReset: ['org_structure_levels'],
						abilityToShowDeletedItems: true,
						deletedOptions: [],
					},
				},
				{
					config: {
						hideTopLabel: true,
						multiple: true,
						disableAddTag: true,
						isFilterField: true,
					},
					schemaConfig: {
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
						deletedOptions: [],
						affectedFiltersToReset: ['org_structure_units'],
					},
					key: 'org_structure_levels',
					label: 'org_structure_levels',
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
					schemaConfig: {
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
						deletedOptions: [],
					},
					key: 'org_structure_units',
					label: 'org_structure_units',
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
					key: 'contract_type',
					label: 'contract_type',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {
						dependsOnWebsiteSettingKeys: ['enable_contract_type'],
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
					},
				},
				{
					config: { hideTopLabel: true },
					key: 'joining_date_from',
					label: 'joining_date_from',
					placeholder: 'fields_list.joining_date_from',
					type: INPUT_BUILDER_TYPES.DATE,
					answer: [],
				},
				{
					config: { hideTopLabel: true },
					key: 'joining_date_to',
					label: 'joining_date_to',
					placeholder: 'fields_list.joining_date_to',
					type: INPUT_BUILDER_TYPES.DATE,
					answer: [],
				},
				{
					config: {
						hideTopLabel: true,
						multiple: true,
						appendToRelativeWrapper: true,
						dropdownPosition: 'auto',
					},
					key: 'availability_status',
					label: 'status',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
				},
			] as DynamicInput[],
		},
	];
};
