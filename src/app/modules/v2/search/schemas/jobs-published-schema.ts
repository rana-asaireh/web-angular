import { FIELDS_VISIBILTY_DEPENDS_ON } from '@shared/constants/filter';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { JOB_POST_GENERAL } from '@shared/constants/general';

export const jobsPublishedSchema = ({
	isStageTemplatesEnabled,
}: {
	isStageTemplatesEnabled: boolean;
}): FiltersSchema[] => {
	return [
		{
			key: 'professional_information',
			label: 'Professional Information',
			filter_inputs: [
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
						translationsPrefix: 'man_power_plan',
					},
					key: 'requisition_type',
					label: 'requisition_type',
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
			],
		},
		{
			key: 'last_stage',
			label: 'last_stage',
			filter_inputs: [
				{
					config: { cachedOptions: [] },
					key: 'stage_templates',
					label: 'fields_list.stage_templates',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {
						dependsOnWebsiteSettingKeys: ['stage_templates_enabled'],
						fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.WEBSITE_SETTINGS,
						affectedFiltersToReset: ['last_stage'],
					},
				},
				{
					config: {
						cachedOptions: [],
						hideTopLabel: !isStageTemplatesEnabled,
					},
					key: 'last_stage',
					label: isStageTemplatesEnabled ? 'man_power_plan.last_stage' : 'last_stage',
					options: [],
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					answer: [],
					schemaConfig: {
						...(isStageTemplatesEnabled && {
							fieldVisibilityDependsOn: FIELDS_VISIBILTY_DEPENDS_ON.FIELD_VALUE,
							isAggregationInput: true,
						}),
					},
				},
			] as DynamicInput[],
			config: { isPanelGroup: isStageTemplatesEnabled },
		},
		{
			key: 'job_details',
			label: 'Job Details',
			filter_inputs: [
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
			key: 'published_date',
			label: 'Date Published',
			isDateRangeSchema: true,
			filter_inputs: [
				{
					config: { hideTopLabel: true },
					key: 'published_date_from',
					label: 'published_date_from',
					type: INPUT_BUILDER_TYPES.DATE,
					answer: [],
				},
				{
					config: { hideTopLabel: true },
					key: 'published_date_to',
					label: 'published_date_to',
					type: INPUT_BUILDER_TYPES.DATE,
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
						defaultParams: {
							activity_status: JOB_POST_GENERAL.PUBLISHED,
						},
					},
					options: [],
					answer: [],
				},
			] as DynamicInput[],
		},
		{
			key: 'availability_status',
			label: 'Status',
			filter_inputs: [
				{
					config: {
						checkboxListClasses: 'flex-column filter-style-wrapper',
						cachedOptions: [],
						hideTopLabel: true,
					},
					key: 'availability_status',
					label: 'status',
					options: [],
					type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
					answer: [],
				},
			] as DynamicInput[],
		},
	];
};
