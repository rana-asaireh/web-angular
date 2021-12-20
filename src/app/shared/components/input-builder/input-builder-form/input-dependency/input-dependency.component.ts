import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants';

@Component({
	selector: 'hyr-input-dependency',
	templateUrl: './input-dependency.component.html',
	styleUrls: ['./input-dependency.component.scss'],
})
export class InputDependencyComponent implements OnInit, OnChanges {
	// TODO:: update values list when insert new option
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputValues: FormArray = new FormArray([]);
	@Input() selectedDropDownValue: DROPDOWN_VALUES | undefined;
	@Input() formFields: DynamicInput[] | undefined;
	// TODO:: type
	// TODO:: check why the id not send on update input
	@Input() inputDependencies: any;
	inputBuilderType = INPUT_BUILDER_TYPES;
	CONDITIONS_LIST = [
		// {id: 'has_value',_id: 'has_value', label:'has_value', option: 'Has Value'},
		{ _id: 'value_equal', label: 'when value equals', option: 'When Value Equals' },
		{ _id: 'two_inputs_equals_value', label: '2 input equals', option: '2 inputs equals a value' },
		{ _id: 'two_inputs_same_value', label: '2 input with same value', option: '2 inputs with same value' },
	];
	ACTIONS_LIST = [
		{ _id: 'hide', label: 'hide', option: 'hide field' },
		{ _id: 'disable', label: 'disable', option: 'disable field' },
		{ _id: 'optional', label: 'optional', option: 'make optional' },
		{ _id: 'required', label: 'required', option: 'make required' },
		{ _id: 'value_equal', label: 'value_equal', option: 'make value equals' }, // select or max of affecting
	];
	condition: DynamicInput = {
		key: 'condition',
		label: 'settings.form_builder.condition',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: [
			// {id: 'has_value',_id: 'has_value', label:'has_value', option: 'Has Value'},
			{ _id: 'value_equal', label: 'when value equals', option: 'When Value Equals' },
			{ _id: 'two_inputs_equals_value', label: '2 input equals', option: '2 inputs equals a value' },
			{ _id: 'two_inputs_same_value', label: '2 input with same value', option: '2 inputs with same value' },
		] as Option[],
	};
	action: DynamicInput = {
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
			{ _id: 'value_equal', label: 'value_equal', option: 'make value equals' }, // select or max of affecting
		] as Option[],
	};
	affectedField: DynamicInput = {
		key: 'affected_field',
		label: 'settings.form_builder.affected_field',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		config: {
			multiple: true,
		},
		options: [] as Option[],
	};
	otherFieldToBeEqualed: DynamicInput = {
		key: 'other_field_to_be_equaled',
		label: 'settings.form_builder.other_field_to_be_equaled',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: [] as Option[],
	};
	affectingDropDownValues: DynamicInput = {
		key: 'affecting_drop_down_values',
		label: 'settings.form_builder.affecting_drop_down_values',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		options: [] as Option[],
	};
	affectingFieldValues: DynamicInput = {
		key: 'affecting_field_value',
		label: 'settings.form_builder.affecting_field_values',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [] as Option[],
	};
	constructor(private fb: FormBuilder) {}

	ngOnInit(): void {}

	get dependencyArray(): FormArray {
		return this.formGroup.get('dependency') as FormArray;
	}

	dependencyGroup(index: number): FormGroup {
		return this.dependencyArray.controls[index] as FormGroup;
	}

	ngOnChanges(): void {
		this.formGroup.addControl('dependency', this.fb.array([]));
		// this.condition.options = this.CONDITIONS_LIST;
		// this.action.options = this.ACTIONS_LIST;
		console.log(this.inputDependencies);
		if (this.formFields) {
			const formFieldsList = this.formFields.map((field: DynamicInput) => {
				return {
					_id: field._id as string,
					label: field.label,
					option: field.label,
				};
			});
			this.otherFieldToBeEqualed.options = [...formFieldsList];
			this.affectedField.options = [...formFieldsList];
			this.otherFieldToBeEqualed = { ...this.otherFieldToBeEqualed };
			this.affectedField = { ...this.affectedField };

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

			this.otherFieldToBeEqualed.options = [...fieldsWithSameType];

			console.log(this.inputValues);
			// this.affectingFieldValues.options = [];
			if (this.selectedDropDownValue) {
				// this.affectingFieldValues.dropdown_values_key = this.selectedDropDownValue;
			}
		}

		if (
			this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES ||
			this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.SINGLE_CHOICES ||
			this.formGroup.value.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST
		) {
			this.affectingFieldValues.options = this.formGroup.value.inputValues.map((value: any) => {
				return {
					_id: value.choice as string,
					label: value.choice,
					option: value.choice,
				};
			});
			// console.log(test)
			// this.affectingFieldValues.options = [...test];
			// this.affectingFieldValues = {...this.affectingFieldValues};
		}

		console.log(this.affectingFieldValues.options);
		if (this.inputDependencies.length) {
			this.inputDependencies.forEach(() => {
				this.addDependency();
			});

			setTimeout(() => {
				console.log(this.inputDependencies);
				this.dependencyArray.patchValue(this.inputDependencies);
			});
		}
	}

	addDependency(): void {
		this.dependencyArray.push(
			this.fb.group({
				condition: new FormControl(''),
				affected_field: new FormControl(''),
				affecting_drop_down_values: new FormControl(''),
				affecting_field_value: new FormControl(''),
				other_field_to_be_equaled: new FormControl(''),
				action: new FormControl(''),
			}),
		);
	}

	removeDependency(index: number): void {
		this.dependencyArray.removeAt(index);
	}
}
