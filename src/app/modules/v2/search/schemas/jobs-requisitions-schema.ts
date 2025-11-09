import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { JOB_POST_GENERAL } from '@shared/constants/general';

export const jobsRequisitionsSchema: FiltersSchema[] = [
	{
		key: 'status',
		label: 'Status',
		filter_inputs: [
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
						requested: true,
						sort: JOB_POST_GENERAL.CREATED_AT,
						requisitionType: '',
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
				key: 'availability_status',
				label: 'status',
				options: [],
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				answer: [],
				schemaConfig: {
					scrollToEndEnabled: true,
				},
			},
		] as DynamicInput[],
	},
];
