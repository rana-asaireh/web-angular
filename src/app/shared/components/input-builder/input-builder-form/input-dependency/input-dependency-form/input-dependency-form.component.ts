import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Dependency, DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { FormArray, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { COMPOSITE, NOW } from '@shared/constants/general';
import {
	DROPDOWN_VALUES,
	INPUT_BUILDER_TYPES,
	INPUT_DEPENDENCY_ACTIONS,
	INPUT_DEPENDENCY_CONDITIONS,
} from '@shared/constants/inputs';

@Component({
	selector: 'hyr-input-dependency-form',
	templateUrl: './input-dependency-form.component.html',
	styleUrls: ['./input-dependency-form.component.scss'],
})
export class InputDependencyFormComponent implements OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputValues: FormArray = new FormArray([]);
	@Input() selectedDropDownValue: DROPDOWN_VALUES | string | undefined;
	@Input() formFields: DynamicInput[] | undefined;
	@Input() dependencyArray: FormArray = new FormArray([]);
	@Input() dependencyIndex!: number;
	@Input() inputDependencies!: Dependency[];
	@Input() selectedInputTypeValue: string | undefined;
	@Output() removeDependency = new EventEmitter();
	inputBuilderType = INPUT_BUILDER_TYPES;
	condition: DynamicInput | undefined;
	action: DynamicInput | undefined;
	affectedField: DynamicInput | undefined;
	affectedFieldValue: DynamicInput | undefined;
	otherFieldToBeEqualed: DynamicInput | undefined;
	affectingFieldValue!: DynamicInput | undefined;
	inputDependencyActions = INPUT_DEPENDENCY_ACTIONS;
	inputDependencyConditions = INPUT_DEPENDENCY_CONDITIONS;
	isAffectingFieldDateType = false;
	isDateTodayFormGroup: FormGroup = new FormGroup({});
	isDateToday: DynamicInput = {
		key: 'isDateToday',
		label: 'settings.form_builder.today',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};

	dependencyGroup(index: number): FormGroup {
		return this.dependencyArray.controls[index] as FormGroup;
	}

	constructor(private translate: TranslateService, private ref: ChangeDetectorRef) {}

	ngOnChanges(): void {
		// TODO reflect new options to options list
		if (this.formFields) {
			this.initAffectingFieldControl();
			const { action } = this.dependencyGroup(this.dependencyIndex).value;
			if (action) {
				this.onActionChanged({ action });
			}
			this.initConditionFieldControl();
			this.initActionFieldControl();
			this.initOtherFieldToBeEqualedFieldControl();
			this.ref.detectChanges();
			this.initAffectedFieldValueControl();
		}
	}

	initOtherFieldToBeEqualedFieldControl(): void {
		if (this.formFields) {
			const fieldsWithSameType = this.formFields
				.filter((field: DynamicInput) => {
					return field.type === this.formGroup.getRawValue()?.inputTypes;
				})
				.map((field: DynamicInput) => {
					return {
						//HYR-9931 added .key because the id could be changed from backend , this one is applied to STC Client. to add dependency for composites in onboarding stage
						_id: field._id || (field.key as string),
						label: field.label,
						option: this.translate.instant('fields_list.' + field.label),
					};
				});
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
	}

	initConditionFieldControl(): void {
		this.condition = {
			key: 'condition',
			label: 'settings.form_builder.apply_action_when_condition',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: {
				exists: true,
			},
			options: [
				{
					_id: this.inputDependencyConditions.HAS_VALUE,
					label: this.inputDependencyConditions.HAS_VALUE,
					option: this.translate.instant('settings.form_builder.has_value'),
				},
				{
					_id: this.inputDependencyConditions.VALUE_EQUAL,
					label: this.inputDependencyConditions.VALUE_EQUAL,
					option: this.translate.instant('settings.form_builder.value_equals'),
				},
				{
					_id: this.inputDependencyConditions.TWO_INPUTS_EQUALS_VALUE,
					label: this.inputDependencyConditions.TWO_INPUTS_EQUALS_VALUE,
					option: this.translate.instant('settings.form_builder.two_inputs_equals_value'),
				},
				{
					_id: this.inputDependencyConditions.TWO_INPUTS_SAME_VALUE,
					label: this.inputDependencyConditions.TWO_INPUTS_SAME_VALUE,
					option: this.translate.instant('settings.form_builder.two_inputs_have_same_value'),
				},
			] as Option[],
			answer: this.inputDependencies ? this.inputDependencies[this.dependencyIndex]?.condition : undefined,
		};
	}

	initActionFieldControl(): void {
		this.action = {
			key: 'action',
			label: 'settings.form_builder.action',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: {
				exists: true,
			},
			options: [
				{
					_id: this.inputDependencyActions.SHOW,
					label: this.inputDependencyActions.SHOW,
					option: this.translate.instant('settings.form_builder.show'),
				},
				{
					_id: this.inputDependencyActions.HIDE,
					label: this.inputDependencyActions.HIDE,
					option: this.translate.instant('settings.form_builder.hide'),
				},
				{
					_id: this.inputDependencyActions.DISABLE,
					label: this.inputDependencyActions.DISABLE,
					option: this.translate.instant('settings.form_builder.disable'),
				},
				{
					_id: this.inputDependencyActions.OPTIONAL,
					label: this.inputDependencyActions.OPTIONAL,
					option: this.translate.instant('settings.form_builder.optional'),
				},
				{
					_id: this.inputDependencyActions.REQUIRED,
					label: this.inputDependencyActions.REQUIRED,
					option: this.translate.instant('settings.form_builder.required'),
				},
				...(this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DATE
					? [
							{
								_id: this.inputDependencyActions.GREATER_THAN,
								label: this.inputDependencyActions.GREATER_THAN,
								option: this.translate.instant('settings.form_builder.should_be_greater_than'),
							},
					  ]
					: []),
				...(this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DATE
					? [
							{
								_id: this.inputDependencyActions.LESS_THAN,
								label: this.inputDependencyActions.LESS_THAN,
								option: this.translate.instant('settings.form_builder.should_be_less_than'),
							},
					  ]
					: []),
				{
					_id: this.inputDependencyActions.SET_VALUE,
					label: this.inputDependencyActions.SET_VALUE,
					option: this.translate.instant('settings.form_builder.set_value'),
				},
				...(this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
				this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_VALUES
					? [
							{
								_id: this.inputDependencyActions.MAX_IS_AFFECTING,
								label: this.inputDependencyActions.MAX_IS_AFFECTING,
								option: this.translate.instant('settings.form_builder.should_has_max_affecting_value'),
							},
					  ]
					: []),
			] as Option[],
			answer: this.inputDependencies ? this.inputDependencies[this.dependencyIndex]?.action : undefined,
		};
	}
	initAffectingFieldControl(): void {
		const showDropDownList =
			this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.SINGLE_CHOICES ||
			this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES ||
			this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST;

		const affectingValue = this.inputDependencies?.[this.dependencyIndex]?.affecting_field_value;
		const affectingFieldValueType = showDropDownList
			? INPUT_BUILDER_TYPES.DROPDOWN_LIST
			: this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_VALUES
			? INPUT_BUILDER_TYPES.DROPDOWN_VALUES
			: INPUT_BUILDER_TYPES.DATE;

		const generatedAfectingValue =
			Array.isArray(affectingValue) && affectingFieldValueType === INPUT_BUILDER_TYPES.DATE
				? affectingValue[0]
				: affectingValue;

		this.affectingFieldValue = {
			key: 'affecting_field_value',
			label: 'settings.form_builder.affecting_field_values',
			type: affectingFieldValueType,
			...(showDropDownList && {
				options: this.formGroup.getRawValue()?.inputValues
					? (this.formGroup.getRawValue()?.inputValues?.map((value: any) => {
							return {
								_id:
									this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST
										? value._id
										: (value.choice as string),
								label:
									this.formGroup.getRawValue()?.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST
										? value._id
										: value.choice,
								option: this.translate.instant(value.choice),
							};
					  }) as Option[])
					: [],
			}),
			...(INPUT_BUILDER_TYPES.DROPDOWN_VALUES && { dropdown_values_key: this.selectedDropDownValue }),
			config: {
				multiple: affectingFieldValueType !== INPUT_BUILDER_TYPES.DATE,
			},
			answer: this.inputDependencies ? generatedAfectingValue : undefined,
		};
		this.isAffectingFieldDateType = this.affectingFieldValue.type === INPUT_BUILDER_TYPES.DATE;
		if (this.isAffectingFieldDateType && generatedAfectingValue === NOW) {
			this.isDateToday = {
				...this.isDateToday,
				value: true,
			};
			this.affectingFieldValue = {
				...this.affectingFieldValue,
				type: this.inputBuilderType.TEXT_INPUT,
			};
			this.isDateTodayFormGroup.patchValue({ isDateToday: true });
			this.dependencyGroup(this.dependencyIndex).patchValue({ affecting_field_value: NOW });
		}
	}

	initAffectedFieldControl(options: DynamicInput[] | undefined = this.formFields): void {
		if (options) {
			this.affectedField = {
				key: 'affected_field',
				label: 'settings.form_builder.affected_field',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				validations: {
					exists: true,
				},
				options: [
					...options.map((field: DynamicInput) => {
						return {
							//HYR-9931 added .key because the id could be changed from backend , this one is applied to STC Client. to add dependency for composites in onboarding stage
							_id: field._id || (field.key as string),
							label: field.label,
							option: this.translate.instant('fields_list.' + field.label),
						};
					}),
				] as Option[],
				answer: this.inputDependencies
					? this.inputDependencies[this.dependencyIndex]?.affected_field
					: undefined,
			};
		}
	}

	initAffectedFieldValueControl(): void {
		this.affectedFieldValue = undefined;
		let affectedField: DynamicInput | undefined;
		if (this.dependencyGroup(this.dependencyIndex).value.affected_field) {
			affectedField = this.formFields?.find((field: any) => {
				return field._id === this.dependencyGroup(this.dependencyIndex).value.affected_field;
			});
		}

		const showDropDownList =
			affectedField?.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES ||
			affectedField?.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES ||
			affectedField?.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST;

		setTimeout(() => {
			this.affectedFieldValue = {
				key: 'affected_field_value',
				label: 'settings.form_builder.affected_field_value',
				...((showDropDownList && { type: INPUT_BUILDER_TYPES.DROPDOWN_LIST }) ||
					(affectedField?.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES && {
						type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
					}) ||
					(affectedField?.type === INPUT_BUILDER_TYPES.PHONE && { type: INPUT_BUILDER_TYPES.PHONE }) ||
					(affectedField?.type === INPUT_BUILDER_TYPES.DATE
						? { type: INPUT_BUILDER_TYPES.DATE }
						: { type: INPUT_BUILDER_TYPES.TEXT_INPUT })),
				options: affectedField?.options?.length ? affectedField?.options : ([] as Option[]),
				...(INPUT_BUILDER_TYPES.DROPDOWN_VALUES && { dropdown_values_key: affectedField?.dropdown_values_key }),
				answer: this.dependencyGroup(this.dependencyIndex).value?.affected_field_value,
				keyReference: Math.random(),
				config: {
					...affectedField?.config,
					translationsPrefix: '',
				},
			};
		});
	}

	onActionChanged({ action }: { action: string }): void {
		const dependencyControl: FormArray = this.formGroup.get('dependency') as FormArray;

		// Update/exclude affected field options according to selected action type
		if (this.formFields) {
			dependencyControl.controls[this.dependencyIndex].patchValue({ affected_field: null });
			switch (action) {
				case 'optional':
					this.initAffectedFieldControl([
						...this.formFields.filter((field: DynamicInput) => {
							return field.validations?.exists && field.type !== COMPOSITE;
						}),
					]);
					break;
				case 'required':
					this.initAffectedFieldControl([
						...this.formFields.filter((field: DynamicInput) => {
							return !field.validations?.exists && field.type !== COMPOSITE;
						}),
					]);
					break;
				case 'value_equal':
					this.initAffectedFieldControl([
						...this.formFields.filter((field: DynamicInput) => {
							return field.type !== INPUT_BUILDER_TYPES.UPLOAD && field.type !== COMPOSITE;
						}),
					]);
					break;
				case 'less_than':
				case 'greater_than':
					this.initAffectedFieldControl([
						...this.formFields.filter((field: DynamicInput) => {
							return field.type === INPUT_BUILDER_TYPES.DATE;
						}),
					]);
					break;
				case 'max_is_affecting':
					this.initAffectedFieldControl([
						...this.formFields.filter((field: DynamicInput) => {
							return field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES || field.type === 'number';
						}),
					]);
					break;
				default:
					// reset affected field options to all fields types
					this.initAffectedFieldControl(this.formFields);
					break;
			}
		}
	}

	isDateTodayCheckUpdated(index: number): void {
		const { isDateToday } = this.isDateTodayFormGroup.getRawValue();
		if (this.affectingFieldValue) {
			this.affectingFieldValue = {
				...this.affectingFieldValue,
				type: isDateToday ? this.inputBuilderType.TEXT_INPUT : this.inputBuilderType.DATE,
			};
		}
		if (isDateToday) {
			this.dependencyGroup(index).controls.affecting_field_value.patchValue(NOW);
		}
	}
}
