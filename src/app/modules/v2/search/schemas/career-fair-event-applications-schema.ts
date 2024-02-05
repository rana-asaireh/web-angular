import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FiltersSchema } from '@shared/models/filters-schema.model';

export const careerFairEventApplicationsSchema: FiltersSchema[] = [
	{
		key: 'experience_level',
		label: 'Experience Level',
		filter_inputs: [
			{
				key: 'experience_level',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				label: 'experience_level',
				placeholder: 'fields_list.experience_level',
				dropdown_values_key: DROPDOWN_VALUES.EXPERIENCE_LEVELS,
				config: {
					hideTopLabel: true,
				},
			},
		],
	},
	{
		key: 'gender',
		label: 'Gender',
		filter_inputs: [
			{
				key: 'gender',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				label: 'gender',
				placeholder: 'fields_list.gender',
				dropdown_values_key: DROPDOWN_VALUES.GENDERS,
				config: {
					hideTopLabel: true,
				},
			},
		],
	},
	{
		key: 'nationality',
		label: 'Nationality',
		filter_inputs: [
			{
				key: 'nationality',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				label: 'nationality',
				placeholder: 'fields_list.nationality',
				dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
				config: {
					hideTopLabel: true,
				},
			},
		],
	},
	{
		key: 'name',
		label: 'Name',
		filter_inputs: [
			{
				key: 'name',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'name',
				placeholder: 'fields_list.name',
				config: {
					hideTopLabel: true,
				},
				searchable: true,
			},
		],
	},
	{
		key: 'mobile_number',
		label: 'Mobile Number',
		filter_inputs: [
			{
				key: 'mobile_number',
				type: INPUT_BUILDER_TYPES.PHONE,
				label: 'mobile_number',
				placeholder: 'fields_list.mobile_number',
				config: {
					hideTopLabel: true,
				},
			},
		],
	},
	{
		key: 'email',
		label: 'Email',
		filter_inputs: [
			{
				key: 'email',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'email',
				placeholder: 'fields_list.email',
				config: {
					hideTopLabel: true,
				},
				searchable: true,
			},
		],
	},
	{
		key: 'fields_of_study',
		label: 'Field Of Study',
		filter_inputs: [
			{
				key: 'fields_of_study',
				label: 'Field Of Study',
				config: {
					hideTopLabel: true,
				},
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.STUDY_MAJORS,
			},
		],
	},
	{
		key: 'registration_date_from',
		label: 'Registration date from',
		filter_inputs: [
			{
				key: 'registration_date_from',
				type: INPUT_BUILDER_TYPES.DATE,
				label: 'registration_date_from',
				placeholder: 'fields_list.registration_date_from',
				config: {
					hideTopLabel: true,
				},
			},
		],
	},
	{
		key: 'registration_date_to',
		label: 'Registration date to',
		filter_inputs: [
			{
				key: 'registration_date_to',
				type: INPUT_BUILDER_TYPES.DATE,
				label: 'registration_date_to',
				placeholder: 'fields_list.registration_date_to',
				config: {
					hideTopLabel: true,
				},
			},
		],
	},
];
