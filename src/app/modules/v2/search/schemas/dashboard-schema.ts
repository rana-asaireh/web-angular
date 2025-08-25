import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const getDashboardSchema = (): FiltersSchema[] => {
	return [
		{
			key: 'date',
			label: 'Date',
			isDateRangeSchema: true,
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
			key: 'recruiter_name',
			label: 'recruiter_name',
			filter_inputs: [
				{
					config: { hideTopLabel: true, isFilterField: true },
					key: 'job_recruiter',
					label: 'recruiter_name',
					dataSource: 'recruiterName',
					searchable: true,
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {
						scrollToEndEnabled: true,
						isSearchable: true,
					},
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
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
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
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
					dropdown_values_key: DROPDOWN_VALUES.CITIES,
					answer: [],
					schemaConfig: {
						countryKey: 'country',
					},
					options: [],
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
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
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
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
					dropdown_values_key: DROPDOWN_VALUES.FUNCTIONAL_AREAS,
					answer: [],
					schemaConfig: {},
				},
			] as DynamicInput[],
		},
		{
			key: 'by_user',
			label: 'by_user',
			filter_inputs: [
				{
					config: { hideTopLabel: true, isFilterField: true },
					key: 'by_user',
					label: 'by_user',
					dataSource: 'byUser',
					searchable: true,
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {
						scrollToEndEnabled: true,
						isSearchable: true,
					},
				},
			] as DynamicInput[],
		},
		{
			key: 'job_status',
			label: 'job_status',
			filter_inputs: [
				{
					config: { hideTopLabel: true, isFilterField: true, isSearchableByApiDisabled: true },
					key: 'job_status',
					label: 'job_status',
					dataSource: 'jobStatus',
					searchable: true,
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
				},
			] as DynamicInput[],
		},
		{
			key: 'job_type',
			label: 'job_type',
			filter_inputs: [
				{
					config: { hideTopLabel: true },
					key: 'job_type',
					label: 'job_type',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
					dropdown_values_key: DROPDOWN_VALUES.JOB_TYPES,
					answer: [],
				},
			] as DynamicInput[],
		},
		{
			key: 'org_structure',
			label: 'org_structure',
			filter_inputs: [
				{
					config: { hideTopLabel: true },
					key: 'org_structure',
					label: 'org_structure',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					dataSource: 'orgStructure',
					schemaConfig: {
						scrollToEndEnabled: true,
						isSearchable: true,
						affectedFiltersToReset: [],
						affectedFiltersToResetWithPrefix: ['org_structure_units', 'selected_level'],
						checkAffectedFiltersToResetOnSubmit: true,
					},
				},
			] as DynamicInput[],
		},
		{
			key: 'job_post',
			label: 'job_post',
			filter_inputs: [
				{
					config: { hideTopLabel: true, multiple: true },
					key: 'job_post',
					label: 'job_post',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES_KEYS.JOB_POST,
					// dataSource: 'jobPost',
					searchable: true,
					options: [],
					answer: [],
					schemaConfig: {
						scrollToEndEnabled: true,
					},
				},
			] as DynamicInput[],
		},
	];
};
