import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { of } from 'rxjs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class DynamicFilterService {
	constructor() {}

	getFilterFields(): Observable<any> {
		const fields: DynamicInput[] = [
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'date',
				pre_defined: false,
				deleted: false,
				_id: '61ff8b89812de90a751cc542',
				placeholder: '',
				key: 'custom_education_date',
				label: 'custom specific date',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				options: [],
				children: [],
				dependency: [],
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'date_range',
				pre_defined: false,
				deleted: false,
				_id: '61ff8b89812de90a751cc542',
				placeholder: '',
				key: 'custom_education_date',
				label: 'custom date range',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				options: [],
				children: [],
				dependency: [],
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'phone',
				pre_defined: false,
				deleted: false,
				_id: '61ff8b95812de90a751cc545',
				placeholder: '',
				key: 'custom_education_phone_',
				label: 'custom education phone ',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				createdAt: '2022-02-06T08:49:26.000Z',
				updatedAt: '2022-02-06T08:49:34.875Z',
				__v: 0,
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'slider',
				pre_defined: false,
				deleted: false,
				_id: '61ff8b95812de90a751cc545',
				placeholder: '',
				key: 'custom_slider',
				label: 'custom slider test ',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				createdAt: '2022-02-06T08:49:26.000Z',
				updatedAt: '2022-02-06T08:49:34.875Z',
				__v: 0,
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'text_input',
				pre_defined: false,
				deleted: false,
				_id: '61ffc5de7f1e5000505f0258',
				placeholder: '',
				key: 'please_explean',
				label: 'please explean',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				options: [],
				children: [],
				dependency: [],
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'single_choices',
				pre_defined: false,
				deleted: false,
				_id: '61ffc5f67f1e5000505f025f',
				placeholder: '',
				key: 'are_u_hero_',
				label: 'are u hero? ',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				config: {
					vertical: true,
				},
				options: [
					{
						with_comment: false,
						_id: '61ffc5f67f1e5000505f0260',
						option: 'yes',
					},
					{
						with_comment: false,
						_id: '61ffc5f67f1e5000505f0261',
						option: 'no',
					},
				],
				children: [],
				dependency: [],
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'composite',
				pre_defined: false,
				deleted: false,
				_id: '61ffc60a7f1e5000505f026c',
				key: 'test_question',
				label: 'test question',
				flat_field: true,
				children: [
					{
						allowed_effect: 'move',
						searchable: false,
						multiple: false,
						children: [],
						type: 'single_choices',
						pre_defined: false,
						_id: '61ffc5f67f1e5000505f025f',
						placeholder: '',
						key: 'are_u_hero_',
						label: 'are u hero? ',
						validations: {
							exists: true,
							isFloat: false,
							isEmail: false,
						},
						config: {
							vertical: true,
							translationsPrefix: 'fields_list',
						},
						options: [
							{
								with_comment: false,
								_id: '61ffc5f67f1e5000505f0260',
								option: 'yes',
							},
							{
								with_comment: false,
								_id: '61ffc5f67f1e5000505f0261',
								option: 'no',
							},
						],
						dependency: [],
					},
					{
						allowed_effect: 'move',
						searchable: false,
						multiple: false,
						children: [],
						type: 'text_input',
						pre_defined: false,
						_id: '61ffc5de7f1e5000505f0258',
						placeholder: '',
						key: 'please_explean',
						label: 'please explean',
						validations: {
							exists: true,
							isFloat: false,
							isEmail: false,
						},
						options: [],
						dependency: [],
						config: {
							translationsPrefix: 'fields_list',
						},
					},
				],
				options: [],
				dependency: [],
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'date',
				pre_defined: false,
				deleted: false,
				_id: '61ffc61c7f1e5000505f0273',
				placeholder: '',
				key: 'custom_date',
				label: 'Custom date',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				options: [],
				children: [],
				dependency: [],
			},

			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'dropdown_list',
				pre_defined: false,
				deleted: false,
				_id: '6201528625d51a02736c170d',
				placeholder: '',
				key: 'custom_options',
				label: 'Custom options',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				options: [
					{
						with_comment: false,
						_id: '6201528625d51a02736c170e',
						option: 'option 1',
					},
					{
						with_comment: false,
						_id: '6201528625d51a02736c170f',
						option: 'option 2',
					},
					{
						with_comment: false,
						_id: '6201528625d51a02736c1710',
						option: 'option 3',
					},
					{
						with_comment: false,
						_id: '6201528625d51a02736c1711',
						option: 'option  4',
					},
				],
				children: [],
				dependency: [],
			},

			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'multiple_choices',
				pre_defined: false,
				_id: '62372389a9abdd003e7757b1',
				deleted: false,
				placeholder: '',
				key: 'filter_multiple_checkboxes',
				label: 'filter multiple checkboxes',
				validations: { exists: true, isFloat: false, isEmail: false },
				options: [
					{ with_comment: false, _id: '62372389a9abdd003e7757b2', option: 'choice 1' },
					{ with_comment: false, _id: '62372389a9abdd003e7757b3', option: 'choice 2' },
					{ with_comment: false, _id: '62372389a9abdd003e7757b4', option: 'choice 3' },
				],
				children: [],
				dependency: [],
			},
			{
				allowed_effect: 'move',
				searchable: false,
				multiple: false,
				type: 'dropdown_list',
				pre_defined: false,
				deleted: false,
				_id: '620152d125d51a02736c171a',
				placeholder: '',
				key: 'custom_option_2',
				label: 'custom option 2',
				validations: {
					exists: true,
					isFloat: false,
					isEmail: false,
				},
				options: [
					{
						with_comment: false,
						_id: '620152d125d51a02736c171b',
						option: 'option 1',
					},
					{
						with_comment: false,
						_id: '620152d125d51a02736c171c',
						option: 'option 2',
					},
					{
						with_comment: false,
						_id: '620152d125d51a02736c171d',
						option: 'option 3',
					},
				],
				children: [],
				dependency: [],
			},
		];
		let formattedFields: DynamicInput[] = [];
		formattedFields = fields.map((field: DynamicInput, index: number) => {
			// TOOD:: change date_range into constant
			if (field.type === 'date_range') {
				fields.splice(index + 1, 0, { ...field, key: `${field.key}_to`, type: INPUT_BUILDER_TYPES.DATE });
				field.key = `${field.key}_from`;
			}
			return field;
		});
		return of(formattedFields);
		// return this.http.get(`${apiPaths.dashboard.advancedFilters}?${query}`);
	}
}
