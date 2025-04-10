import { Schema } from '@shared/models/registration-form.model';
import {
	INPUT_BUILDER_TYPES,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	GRADES,
	INPUT_DEPENDENCY_CONDITIONS,
	INPUT_DEPENDENCY_ACTIONS,
} from './inputs';

const educationInformationEndDateInputGeneratedId = 'education_end_date';
export const educationInformationEasyApprovalSchema: Schema = {
	title: 'job_seeker.education',
	section: 'education_information',
	editModalButtonType: 'section',
	fields: [
		{
			key: 'education_information',
			label: 'education',
			type: 'composite',
			multiple: true,
			children: [
				{
					key: 'country',
					label: 'job_seeker.country',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					validations: {
						exists: true,
					},
				},
				{
					key: 'city',
					label: 'job_seeker.city',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.CITIES,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					validations: {
						exists: true,
					},
				},
				{
					key: 'university_or_school',
					label: 'job_seeker.university_or_school',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.UNIVERSITIES,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					validations: {
						exists: true,
					},
					config: {
						addTag: true,
					},
				},
				{
					key: 'field_of_study',
					label: 'job_seeker.field_of_study',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.STUDY_MAJORS,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					validations: {
						exists: true,
					},
					config: {
						addTag: true,
					},
				},
				{
					key: 'educational_qualification',
					label: 'job_seeker.educational_qualification',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: DROPDOWN_VALUES.EDUCATION_LEVELS,
					dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
					validations: {
						exists: true,
					},
				},
				{
					key: 'grading_system',
					label: 'job_seeker.grading_system',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					options: GRADES.map(grade => {
						return {
							_id: `${grade}`,
							option: `${grade}`,
						};
					}),
					validations: {
						exists: true,
					},
				},
				{
					key: 'grade',
					label: 'job_seeker.grade',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					validations: {
						isFloat: true,
						exists: true,
					},
				},
				{
					key: 'start_date',
					label: 'job_seeker.start_date_education',
					type: INPUT_BUILDER_TYPES.DATE,
					validations: {
						exists: true,
						max_date: 'now',
					},
					config: {
						is_birth_date: true,
					},
				},
				{
					_id: educationInformationEndDateInputGeneratedId,
					key: 'end_date',
					label: 'job_seeker.end_date_education',
					type: INPUT_BUILDER_TYPES.DATE,
					validations: {
						exists: true,
						max_date: 'now',
					},
					config: {
						is_birth_date: true,
					},
				},
				{
					key: 'currently_studying',
					label: 'job_seeker.currently_studying',
					type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
					validations: {
						exists: true,
						isFloat: false,
						isEmail: false,
						isBoolean: true,
					},
					options: [
						{ _id: 'true', option: 'true', label: 'fields_list.true' },
						{ _id: 'false', option: 'false', label: 'fields_list.false' },
					],
					dependency: [
						{
							condition: INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL,
							affected_field: educationInformationEndDateInputGeneratedId,
							affected_field_value: null,
							affecting_field_value: ['true'],
							other_field_to_be_equaled: null,
							action: INPUT_DEPENDENCY_ACTIONS.HIDE,
						},
					],
				},
			],
		},
	],

	apiCallKey: 'education',
};
