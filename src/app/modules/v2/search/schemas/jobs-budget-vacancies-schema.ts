import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { JOB_POST_GENERAL } from '@shared/constants/general';

export const getJobsBudgetVacanciesSchema = ({ canShowJobType }: { canShowJobType: boolean }): FiltersSchema[] => {
	return [
		{
			key: 'status',
			label: '',
			filter_inputs: [
				...(canShowJobType
					? [
							{
								key: 'jobType',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								label: 'vacancy_type',
								answer: ['planned'],
								options: [
									{ _id: 'planned', option: 'man_power_plan.planned' },
									{ _id: 'suggested', option: 'man_power_plan.suggested' },
								],
								config: {
									checkboxListClasses: 'flex-column filter-style-wrapper',
									cachedOptions: [],
									hideTopLabel: true,
								},
							},
					  ]
					: []),
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					key: 'sector',
					label: 'sector',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					key: 'functional_area',
					label: 'functional_area',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					key: 'job_type',
					label: 'job_type',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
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
						useTitleInsteadOfTermInFilter: true,
						includeQueryParamsInFilter: true,
						defultOptions: {
							planned: true,
							sort: JOB_POST_GENERAL.CREATED_AT,
						},
					},
					options: [],
					answer: [],
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					schemaConfig: {
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
					},
					key: 'contract_period',
					label: 'contract_periods',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					key: 'by_user',
					label: 'by_users',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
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
					placeholder: 'fields_list.org_structure',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
					schemaConfig: {
						affectedFiltersToReset: ['org_structure_levels'],
						abilityToShowDeletedItems: true,
						deletedOptions: [],
					},
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					schemaConfig: {
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
						deletedOptions: [],
						affectedFiltersToReset: ['org_structure_units'],
					},
					key: 'org_structure_levels',
					label: 'org_structure_levels',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					schemaConfig: {
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
						deletedOptions: [],
					},
					key: 'org_structure_units',
					label: 'org_structure_units',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
				},
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					key: 'contract_type',
					label: 'contract_type',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
					schemaConfig: {
						dependsOnWebsiteSettingKeys: ['enable_contract_type'],
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
					},
				},
			] as DynamicInput[],
		},
		{
			key: 'joining_date',
			label: 'Joining Date',
			isDateRangeSchema: true,
			filter_inputs: [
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
			] as DynamicInput[],
		},
	];
};
