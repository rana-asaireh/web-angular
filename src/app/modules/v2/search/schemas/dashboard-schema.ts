// import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
// the index of  city (index = 3) and org_structure_units (index = 5) should not be changed or
// you should check the method @editDashboardSchema on JobAnalyticsComponent that depends on
// theses indexes to have a direct indexing

export const getDashboardSchema = ({
	isByUserDisabled,
	isOrgStructureDisabled,
}: {
	isByUserDisabled: boolean;
	isOrgStructureDisabled: boolean;
}): FiltersSchema[] => {
	return [
		{
			key: 'date',
			label: 'Date',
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
					key: 'recruiter_name',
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
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {},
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
					config: { hideTopLabel: true, isFilterField: true, isDisabled: isByUserDisabled },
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
					config: { hideTopLabel: true, isFilterField: true },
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
					dropdown_values_key: DROPDOWN_VALUES.JOB_TYPES,
					answer: [],
				},
			] as DynamicInput[],
		},

		// {
		// 	key: 'org_structure_units',
		// 	label: 'org_structure_units',
		// 	// TODO:to be optimized depending on the number of uints
		// 	filter_inputs: [
		// 		...new Array(10).fill(1).map(() => {
		// 			return {
		// 				config: { hideTopLabel: true },
		// 				key: 'org_structure_units',
		// 				label: '',
		// 				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		// 				answer: [],
		// 				options: [],
		// 				schemaConfig: {
		// 					scrollToEndEnabled: true,
		// 					isSearchable: true,
		// 					fieldVisibiltyDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
		// 					noTranslationsPrefix: true,
		// 					isMultipleWithSamekeys: true,
		// 				},
		// 			};
		// 		}),
		// 	] as DynamicInput[],
		// },
		{
			key: 'org_structure',
			label: 'org_structure',
			filter_inputs: [
				{
					config: { hideTopLabel: true, isDisabled: isOrgStructureDisabled },
					key: 'org_structure',
					label: 'org_structure',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					dataSource: 'orgStructure',
					schemaConfig: {
						scrollToEndEnabled: true,
						isSearchable: true,
						affectedFiltersToReset: ['org_structure_units'],
						deleteParamsWithPrefix: 'org_structure_units',
					},
				},
			] as DynamicInput[],
		},
	];
};
