import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { FormArray, FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-input-dependency-form',
	templateUrl: './input-dependency-form.component.html',
	styleUrls: ['./input-dependency-form.component.scss'],
})
export class InputDependencyFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputValues: FormArray = new FormArray([]);
	@Input() selectedDropDownValue: DROPDOWN_VALUES | undefined;
	@Input() formFields: DynamicInput[] | undefined;
	@Input() dependencyArray: FormArray = new FormArray([]);
	@Input() dependencyIndex!: number;
	// TODO:: type
	// TODO:: check why the id not send on update input
	@Input() inputDependencies: any;
	@Input() selectedInputTypeValue: string | undefined;
	@Output() removeDependency = new EventEmitter();
	inputBuilderType = INPUT_BUILDER_TYPES;
	condition: DynamicInput | undefined;
	action: DynamicInput | undefined;
	affectedField: DynamicInput | undefined;
	affectedFieldValue: DynamicInput | undefined;
	otherFieldToBeEqualed: DynamicInput | undefined;
	affectingFieldValue!: DynamicInput | undefined;

	dependencyGroup(index: number): FormGroup {
		return this.dependencyArray.controls[index] as FormGroup;
	}

	constructor() {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		if (this.formFields) {
			const formFieldsList = this.formFields.map((field: DynamicInput) => {
				return {
					_id: field._id as string,
					label: field.label,
					option: field.label,
				};
			});

			const fieldsWithSameType = this.formFields
				.filter((field: DynamicInput) => {
					return field.type === this.formGroup.value.inputTypes;
				})
				.map((field: DynamicInput) => {
					return {
						_id: field._id as string,
						label: field.label,
						option: field.label,
					};
				});

			this.condition = {
				key: 'condition',
				label: 'settings.form_builder.condition',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				validations: {
					exists: true,
				},
				options: [
					{ _id: 'has_value', label: 'when has value', option: 'When Has Value' },
					{ _id: 'value_equal', label: 'when value equals', option: 'When Value Equals' },
					{ _id: 'two_inputs_equals_value', label: '2 input equals', option: '2 inputs equals a value' },
					{
						_id: 'two_inputs_same_value',
						label: '2 input with same value',
						option: '2 inputs with same value',
					},
				] as Option[],
				answer: this.inputDependencies[this.dependencyIndex]?.condition,
			};
			this.action = {
				key: 'action',
				label: 'settings.form_builder.action',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				validations: {
					exists: true,
				},
				options: [
					{ _id: 'hide', label: 'hide', option: 'hide field' },
					{ _id: 'disable', label: 'disable', option: 'disable field' },
					{ _id: 'optional', label: 'optional', option: 'make optional' },
					{ _id: 'required', label: 'required', option: 'make required' },
					{
						_id: 'max_is_affecting',
						label: 'max_is_affecting',
						option: 'should has the max of affecting field',
					}, // for inputs with order
					{ _id: 'greater_than', label: 'greater_than', option: 'should be greater than' }, // for dates
					{ _id: 'less_than', label: 'less_than', option: 'should be less than' }, // for dates
					{ _id: 'value_equal', label: 'value_equal', option: 'make value equals' }, // select or max of affecting
				] as Option[],
				answer: this.inputDependencies[this.dependencyIndex]?.action,
			};
			this.affectedField = {
				key: 'affected_field',
				label: 'settings.form_builder.affected_field',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				validations: {
					exists: true,
				},
				options: [...formFieldsList] as Option[],
				answer: this.inputDependencies[this.dependencyIndex]?.affected_field,
			};
			this.otherFieldToBeEqualed = {
				key: 'other_field_to_be_equaled',
				label: 'settings.form_builder.other_field_to_be_equaled',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				validations: {
					exists: true,
				},
				options: [...fieldsWithSameType] as Option[],
				answer: this.inputDependencies[this.dependencyIndex]?.other_field_to_be_equaled,
			};
		}

		// TODO convert to switch
		if (
			this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES ||
			this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.SINGLE_CHOICES ||
			this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST
		) {
			// TODO reflect new options to options list
			// TODO // remove add dependency for some types
			// TODO reflect changing types
			this.affectingFieldValue = {
				key: 'affecting_field_value',
				label: 'settings.form_builder.affecting_field_values',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: this.formGroup.value.inputValues.map((value: any) => {
					return {
						_id: value.choice as string,
						label: value.choice,
						option: value.choice,
					};
				}) as Option[],
				config: {
					multiple: true,
				},
				answer: this.inputDependencies[this.dependencyIndex]?.affecting_field_value,
			};
		} else if (this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
			this.affectingFieldValue = {
				key: 'affecting_field_value',
				label: 'settings.form_builder.affecting_field_values',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: this.selectedDropDownValue,
				options: [] as Option[],
				config: {
					multiple: true,
				},
				answer: this.inputDependencies[this.dependencyIndex]?.affecting_field_value,
			};
		} else if (this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.DATE) {
			this.affectingFieldValue = {
				key: 'affecting_field_value',
				label: 'settings.form_builder.affecting_field_values',
				type: INPUT_BUILDER_TYPES.DATE,
				answer: this.inputDependencies[this.dependencyIndex]?.affecting_field_value,
			};
		}
		this.showAffectedFieldValueControl();
	}

	showAffectedFieldValueControl(): void {
		this.dependencyGroup(this.dependencyIndex).patchValue({ affected_field_value: null });
		let affectedField = null;
		if (this.dependencyGroup(this.dependencyIndex).value.affected_field) {
			affectedField = this.formFields?.find((field: any) => {
				return field._id === this.dependencyGroup(this.dependencyIndex).value.affected_field;
			});
		}

		switch (affectedField?.type) {
			case INPUT_BUILDER_TYPES.DROPDOWN_LIST:
			case INPUT_BUILDER_TYPES.SINGLE_CHOICES:
			case INPUT_BUILDER_TYPES.MULTIPLE_CHOICES:
				this.affectedFieldValue = {
					key: 'affected_field_value',
					label: 'settings.form_builder.affected_field_value',
					type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
					options: affectedField?.options?.length ? affectedField?.options : ([] as Option[]),
					answer: this.dependencyGroup(this.dependencyIndex).value?.affected_field_value,
				};
				break;
			case INPUT_BUILDER_TYPES.DATE:
				this.affectedFieldValue = {
					key: 'affected_field_value',
					label: 'settings.form_builder.affected_field_value',
					type: INPUT_BUILDER_TYPES.DATE,
					answer: this.dependencyGroup(this.dependencyIndex).value?.affected_field_value,
				};
				break;
			case INPUT_BUILDER_TYPES.DROPDOWN_VALUES:
				this.affectedFieldValue = {
					key: 'affected_field_value',
					label: 'settings.form_builder.affected_field_value',
					type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					dropdown_values_key: this.selectedDropDownValue,
					answer: this.dependencyGroup(this.dependencyIndex).value?.affected_field_value,
				};
				break;
			case INPUT_BUILDER_TYPES.PHONE:
				this.affectedFieldValue = {
					key: 'affected_field_value',
					label: 'settings.form_builder.affected_field_value',
					type: INPUT_BUILDER_TYPES.PHONE,
					answer: this.dependencyGroup(this.dependencyIndex).value?.affected_field_value,
				};
				break;
			default:
				this.affectedFieldValue = {
					key: 'affected_field_value',
					label: 'settings.form_builder.affected_field_value',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					answer: this.dependencyGroup(this.dependencyIndex).value?.affected_field_value,
				};
		}
	}
}
