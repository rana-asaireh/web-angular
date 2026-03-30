import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';

export const jobsRequisitionsSchema: FiltersSchema[] = [
	{
		key: 'status',
		label: 'Status',
		filter_inputs: [
			{
				config: {
					hideTopLabel: true,
					multiple: true,
				},
				key: 'requested_by',
				label: 'requested_by',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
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
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES_KEYS.ORG_STRUCTURE,
				answer: [],
				schemaConfig: {
					affectedFiltersToReset: ['org_structure_levels', 'org_structure_units'],
					abilityToShowDeletedItems: true,
					deletedOptions: [],
				},
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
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
				config: { hideTopLabel: true, multiple: true },
				key: 'job_post',
				label: 'job_title',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES_KEYS.JOB_POST,
				searchable: true,
				schemaConfig: {
					customDropdownSearchKey: 'title',
					includeUrlQueryParams: true,
					defaultParams: {},
				},
				options: [],
				answer: [],
			},
			{
				config: {
					hideTopLabel: true,
					multiple: true,
				},
				key: 'availability_status',
				label: 'status',
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				answer: [],
				schemaConfig: {
					scrollToEndEnabled: true,
				},
			},
		] as DynamicInput[],
	},
];
