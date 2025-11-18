import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';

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
				options: [],
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES_KEYS.ORG_STRUCTURE,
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
