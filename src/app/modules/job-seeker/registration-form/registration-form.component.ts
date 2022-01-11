import { Component, OnInit } from '@angular/core';
import { RegistrationFormService } from './services/registration-form.service';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Dependency, DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Profile } from '@shared/models/profile.model';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import {
	COMPOSITE,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	INPUT_BUILDER_TYPES,
	INPUT_DEPENDENCY_ACTIONS,
	INPUT_DEPENDENCY_CONDITIONS,
} from '@shared/constants';
import { fromNgbDateToDate, generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { apiPaths } from '@shared/api-paths';
import { ListService } from '../../admin/dropdown-values/list/list.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-registration-form',
	templateUrl: './registration-form.component.html',
	styleUrls: ['./registration-form.component.scss'],
})
export class RegistrationFormComponent implements OnInit {
	profileData!: Profile;
	registrationFormStep: RegistrationFormStep | undefined;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	formSections!: RegistrationFormSection[];
	stepsCount = 0;
	activeStepNumber = 1;
	isSubmitDisabled = false;
	formActionTypes = {
		next: 'next',
		back: 'back',
	};
	websiteSettings: any;

	// TODO :: work on form submit validation in all builder
	constructor(
		private registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private listService: ListService,
		private inputsGenerator: InputsGeneratorService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.getRegistrationFormData();
	}

	navigateToProfile(): void {
		this.router.navigate(['/job-seeker/profile']);
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.websiteSettings = settings;
		});
	}
	getRegistrationFormData(actionType: string = this.formActionTypes.next): any {
		this.registrationFormService.getRegistrationFormData().subscribe((data: Profile) => {
			if (!data.completed) {
				this.profileData = data;
				this.activeStepNumber =
					actionType === this.formActionTypes.back ? --this.activeStepNumber : data.complete_step;
				this.getRegistrationFormStep(this.activeStepNumber);
			} else {
				this.navigateToProfile();
			}
		});
	}

	getRegistrationFormStep(activeStep: number = 1): any {
		this.registrationFormService
			.getRegistrationFormStep(activeStep + 1)
			.subscribe((stepData: RegistrationFormStep) => {
				this.registrationFormStep = stepData;
				this.stepsCount = stepData.steps_count;
				this.registrationStepFormGroup.patchValue({ id: stepData._id });
				this.renderStepSectionsForm(stepData.sections);
				this.formSections = [...stepData.sections];
			});
	}

	get formGroup(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	section(sectionIndex: number): FormGroup {
		return this.formGroup.controls[sectionIndex] as FormGroup;
	}

	sectionFields(sectionIndex: number): FormArray {
		return this.section(sectionIndex)?.controls.fields as FormArray;
	}

	sectionField(sectionIndex: number, fieldIndex: number): FormGroup {
		return this.sectionFields(sectionIndex)?.controls[fieldIndex] as FormGroup;
	}

	subFieldGroup(
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number,
		fieldKey: string,
		subFieldKey: string,
	): FormGroup {
		const sectionFieldsGroup: FormGroup = this.sectionField(sectionIndex, fieldIndex).controls[
			fieldKey
		] as FormGroup;
		const fieldsGroup: FormGroup = sectionFieldsGroup.controls[mainCompositeFieldIndex] as FormGroup;
		return fieldsGroup?.controls[subFieldKey] as FormGroup;
	}

	generateCastFieldValue(value: any, field: DynamicInput): any {
		let fieldValue;
		if (Array.isArray(value)) {
			if (
				field.type !== INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
				field.type !== INPUT_BUILDER_TYPES.DROPDOWN_LIST &&
				field.multiple
			) {
				// get item id instead of full object
				const formattedArray = value.map((item: any) => {
					Object.entries(item).forEach((arrayItem: any) => {
						if (arrayItem[1]?._id) {
							item[arrayItem[0]] = arrayItem[1]?._id;
						}
					});
				});
				fieldValue = [...formattedArray];
			} else {
				fieldValue = value;
			}
		} else if (typeof value === 'undefined' || value == null) {
			fieldValue = value;
		} else if (value?._id) {
			fieldValue = value._id;
		} else {
			fieldValue = String(value);
		}

		return fieldValue;
	}
	renderStepSectionsForm(stepSections: RegistrationFormSection[]): void {
		stepSections.forEach((section: RegistrationFormSection, sectionIndex: number) => {
			let sectionFieldsGroup: FormGroup[] = [];

			// loop on sections fields schema to generate the form
			section?.fields?.forEach((field: DynamicInput, fieldIndex: number) => {
				// if no value for field and there is default value for sector then init the field with the default
				if (
					field.dropdown_values_key === DROPDOWN_VALUES.SECTORS &&
					!this.profileData[field.key] &&
					this.websiteSettings?.default_values?.jobseeker_sector
				) {
					field.answer = this.websiteSettings?.default_values.jobseeker_sector?._id;
				}
				// if no value for field and there is default value for nationality then init the field with the default
				else if (
					field.dropdown_values_key === DROPDOWN_VALUES.NATIONALITIES &&
					!this.profileData[field.key] &&
					this.websiteSettings?.default_values?.jobseeker_nationality
				) {
					field.answer = this.websiteSettings?.default_values?.jobseeker_nationality?._id;
				}
				// if no value for field and there is default value for country then init the field with the default
				else if (
					field.dropdown_values_key === DROPDOWN_VALUES.COUNTRIES &&
					!this.profileData[field.key] &&
					this.websiteSettings?.default_values?.jobseeker_country_of_residence
				) {
					field.answer = this.websiteSettings?.default_values?.jobseeker_country_of_residence?._id;
				} else {
					field.value = this.generateCastFieldValue(this.profileData[field.key], field);
					field.answer = this.generateCastFieldValue(this.profileData[field.key], field);
				}

				sectionFieldsGroup = [...this.generateFieldFormControls(field, sectionFieldsGroup, field.key)];
			});

			this.formGroup.push(
				new FormGroup({
					id: new FormControl(section._id),
					title: new FormControl(section.title),
					fields: new FormArray(sectionFieldsGroup),
				}),
			);
		});

		// delay apply dependencies till the form controls stabilized
		setTimeout(() => {
			this.applyDependencies(stepSections);
		});
	}

	applyDependencies(stepSections: RegistrationFormSection[]): void {
		stepSections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: DynamicInput) => {
				if (field.type !== COMPOSITE && field.dependency?.length) {
					this.fieldUpdated({
						dependency: field.dependency,
						checkboxTargetValue:
							field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
								? field.value.length
									? field.value[0]
									: null
								: undefined,
						inputType: field.type,
						value: field.value, // value of current input,
						options: field.options,
					});
				}
			});
		});
	}

	getAffectField(targetInputId: string): any {
		let fieldIndex = -1;
		let subFieldIndex = -1;
		return this.registrationFormStep?.sections
			.map((section: RegistrationFormSection, sectionIndex: number) => {
				fieldIndex = section.fields.findIndex((field: DynamicInput) => {
					if (field.children?.length) {
						subFieldIndex = field.children.findIndex((subField: DynamicInput) => {
							return subField._id === targetInputId;
						});
					}
					return field._id === targetInputId || subFieldIndex > -1;
				});
				return {
					fieldIndex,
					subFieldIndex,
					subField: section.fields[fieldIndex]?.children?.[subFieldIndex],
					field: section.fields[fieldIndex],
					sectionIndex,
				};
			})
			.filter(
				(targetFields: {
					sectionIndex: number;
					fieldIndex: number;
					subFieldIndex: number;
					field: DynamicInput;
				}) => {
					if (targetFields.subFieldIndex) {
						return (
							targetFields.sectionIndex !== -1 &&
							targetFields.fieldIndex !== -1 &&
							targetFields.subFieldIndex &&
							targetFields.field
						);
					} else {
						return targetFields.sectionIndex !== -1 && targetFields.fieldIndex !== -1 && targetFields.field;
					}
				},
			);
	}

	isThereSharedElements(arr1: string[], arr2: string[]): boolean {
		if (arr1 && arr2) {
			return arr1.some(item => arr2.includes(item));
		}
		return false;
	}

	isTwoArraysEqual(arr1: string[], arr2: string[]): boolean {
		return arr1.sort().toString() === arr2.sort().toString();
	}

	// will be used to check if field hidden when the affecting and affected in same composite
	isCompositeFieldHidden(field: DynamicInput, subFieldKey: string): any {
		return field[subFieldKey]?.isHidden;
	}

	checkboxUpdated($event: any, mainCompositeFieldIndex: number = -1): void {
		if ($event.input.dependency.length) {
			const data = {
				dependency: $event.input.dependency,
				checkboxTargetValue: undefined,
				inputType: $event.input.type,
				value: '', // value of current input
				mainCompositeFieldIndex,
			};
			if ($event.input.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
				data.value = $event.event.value;
			} else if ($event.input.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) {
				data.value = $event.event.control.value;
				data.checkboxTargetValue = $event.event.targetValue;
			}
			this.fieldUpdated(data);
		}
	}

	dateUpdated(
		$event: any,
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number = -1,
		subIndex: number = -1,
	): void {
		if (this.registrationFormStep && mainCompositeFieldIndex !== -1) {
			const compositeField: DynamicInput = this.registrationFormStep.sections[sectionIndex].fields[fieldIndex]
				.children?.[subIndex] as DynamicInput;
			if (compositeField) {
				compositeField.answer = $event.event.date;
			}
		}

		if ($event.input.dependency.length) {
			const data = {
				dependency: $event.input.dependency,
				inputType: $event.input.type,
				value: yearMonthDay($event.event.date), // value of current input
				mainCompositeFieldIndex,
			};
			this.fieldUpdated(data);
		}
	}

	dropDownChanged($event: any, sectionIndex: number, fieldIndex: number, mainCompositeFieldIndex: number = -1): void {
		if ($event.input.dependency.length) {
			const data = {
				dependency: $event.input.dependency,
				inputType: $event.input.type,
				value: $event.event.id, // value of current input
				options: $event.input.options,
				mainCompositeFieldIndex,
			};
			this.fieldUpdated(data);
		}

		if (this.registrationFormStep && mainCompositeFieldIndex === -1) {
			this.registrationFormStep.sections[sectionIndex].fields[fieldIndex].answer = $event.event.id;
		}
	}

	fieldUpdated(fieldData: {
		dependency: Dependency[];
		checkboxTargetValue?: any;
		inputType: string;
		value: string | string[];
		options?: any[];
		mainCompositeFieldIndex?: number;
	}): void {
		let applyCheckboxAction = true;
		fieldData.dependency?.forEach((dependency: Dependency) => {
			const targetFieldIndex = this.getAffectField(dependency.affected_field);
			// affected field
			let registrationFormField = this.registrationFormStep?.sections[targetFieldIndex[0]?.sectionIndex]?.fields[
				targetFieldIndex[0].fieldIndex
			];

			const sectionFieldControl: any[] = [];
			// get target affected field in composite
			if (targetFieldIndex[0].subFieldIndex > -1) {
				const arrayTargetControl: FormArray = this.sectionField(
					targetFieldIndex[0].sectionIndex,
					targetFieldIndex[0].fieldIndex,
				).controls[targetFieldIndex[0].field.key] as FormArray;
				arrayTargetControl.controls.forEach((_, arrayItemIndex: number) => {
					sectionFieldControl.push(
						this.subFieldGroup(
							targetFieldIndex[0].sectionIndex,
							targetFieldIndex[0].fieldIndex,
							arrayItemIndex,
							targetFieldIndex[0].field.key,
							targetFieldIndex[0].field.children[targetFieldIndex[0].subFieldIndex].key,
						),
					);
				});

				// affected field
				registrationFormField = this.registrationFormStep?.sections[targetFieldIndex[0].sectionIndex].fields[
					targetFieldIndex[0].fieldIndex
				]?.children?.[targetFieldIndex[0].subFieldIndex];

				// get target affected field outside composite
			} else {
				sectionFieldControl.push(
					this.sectionField(targetFieldIndex[0].sectionIndex, targetFieldIndex[0].fieldIndex),
				);
			}

			let otherFieldToBeEqualedValue: any = [];
			if (dependency.other_field_to_be_equaled) {
				const otherFieldToBeEqualed = this.getAffectField(dependency.other_field_to_be_equaled);
				let otherFieldToBeEqualedControl = null;

				// get other field to be equaled in composite case
				if (otherFieldToBeEqualed[0].subFieldIndex > -1) {
					otherFieldToBeEqualedControl = this.sectionField(
						otherFieldToBeEqualed[0].sectionIndex,
						otherFieldToBeEqualed[0].fieldIndex,
					);
					otherFieldToBeEqualedControl = this.subFieldGroup(
						otherFieldToBeEqualed[0].sectionIndex,
						otherFieldToBeEqualed[0].fieldIndex,
						otherFieldToBeEqualed[0].subFieldIndex,
						otherFieldToBeEqualed[0].field.key,
						otherFieldToBeEqualed[0].field.children[otherFieldToBeEqualed[0].subFieldIndex].key,
					);
					// get other field to be equaled in normal field case
				} else {
					otherFieldToBeEqualedControl = this.sectionField(
						otherFieldToBeEqualed[0].sectionIndex,
						otherFieldToBeEqualed[0].fieldIndex,
					);
				}

				otherFieldToBeEqualedValue = otherFieldToBeEqualedControl.value[otherFieldToBeEqualed[0].field.key];
			}

			// for multiple checkbox case
			if (fieldData.checkboxTargetValue && fieldData.value && dependency.affecting_field_value) {
				applyCheckboxAction = this.isThereSharedElements(
					fieldData.value as string[],
					dependency.affecting_field_value,
				);
			}

			// if its date convert the date format to string
			if (otherFieldToBeEqualedValue?.year) {
				otherFieldToBeEqualedValue = yearMonthDay(otherFieldToBeEqualedValue);
			}

			if (this.registrationFormStep && targetFieldIndex && targetFieldIndex[0]) {
				// get current affecting field value
				let affectingFieldTargetValue: string | string[] | null = null;
				if (fieldData.inputType === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) {
					if (dependency.condition === INPUT_DEPENDENCY_CONDITIONS.HAS_VALUE && !fieldData.value.length) {
						affectingFieldTargetValue = '';
					} else {
						affectingFieldTargetValue = fieldData.checkboxTargetValue;
					}
				} else {
					affectingFieldTargetValue = fieldData.value;
				}

				// check if can apply affecting field action on affected field
				const canApplyAction =
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_EQUALS_VALUE &&
						((fieldData.inputType !== INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
							dependency.affecting_field_value.includes(affectingFieldTargetValue) &&
							dependency.affecting_field_value.includes(otherFieldToBeEqualedValue) &&
							otherFieldToBeEqualedValue === affectingFieldTargetValue) ||
							(fieldData.inputType === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
								otherFieldToBeEqualedValue.length &&
								this.isThereSharedElements(
									fieldData.value as string[],
									dependency.affecting_field_value,
								) &&
								otherFieldToBeEqualedValue.includes(fieldData.checkboxTargetValue)))) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_SAME_VALUE &&
						((fieldData.inputType !== INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
							otherFieldToBeEqualedValue === affectingFieldTargetValue) ||
							(fieldData.inputType === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
								otherFieldToBeEqualedValue.length &&
								this.isTwoArraysEqual(fieldData.value as string[], otherFieldToBeEqualedValue)))) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL &&
						dependency.affecting_field_value.includes(affectingFieldTargetValue) &&
						fieldData.inputType !== INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL &&
						applyCheckboxAction &&
						fieldData.checkboxTargetValue) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.HAS_VALUE && affectingFieldTargetValue);

				// check if can n't apply affecting field action on affected field
				const canNotApplyAction =
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_EQUALS_VALUE &&
						(!dependency.affecting_field_value.includes(affectingFieldTargetValue) ||
							!dependency.affecting_field_value.includes(otherFieldToBeEqualedValue))) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_SAME_VALUE &&
						fieldData.inputType !== INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
						otherFieldToBeEqualedValue !== affectingFieldTargetValue) ||
					(fieldData.inputType === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
						!this.isTwoArraysEqual(fieldData.value as string[], otherFieldToBeEqualedValue)) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL &&
						!dependency.affecting_field_value.includes(affectingFieldTargetValue)) ||
					(!applyCheckboxAction && fieldData.checkboxTargetValue) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.HAS_VALUE && !affectingFieldTargetValue);

				if (registrationFormField) {
					switch (dependency.action) {
						case INPUT_DEPENDENCY_ACTIONS.OPTIONAL:
						case INPUT_DEPENDENCY_ACTIONS.REQUIRED:
							if (canApplyAction) {
								registrationFormField.validations = {
									...registrationFormField.validations,
									exists: dependency.action !== INPUT_DEPENDENCY_ACTIONS.OPTIONAL,
								};
								// sectionFieldControl.setValidators([Validators.required]);
								registrationFormField.keyReference = Math.random();
							} else if (canNotApplyAction) {
								registrationFormField.validations = {
									...registrationFormField.validations,
									exists: dependency.action === INPUT_DEPENDENCY_ACTIONS.OPTIONAL,
								};
								registrationFormField.keyReference = Math.random();
							}
							break;

						case INPUT_DEPENDENCY_ACTIONS.DISABLE:
						case INPUT_DEPENDENCY_ACTIONS.ENABLE:
							if (canApplyAction) {
								if (dependency.action === INPUT_DEPENDENCY_ACTIONS.DISABLE) {
									sectionFieldControl.forEach((fieldControl: any) => {
										fieldControl.disable();
									});
									registrationFormField.config = {
										...registrationFormField.config,
										isReadOnly: true,
									};
								} else {
									sectionFieldControl.forEach((fieldControl: any) => {
										fieldControl.enable();
									});
									registrationFormField.config = {
										...registrationFormField.config,
										isReadOnly: false,
									};
								}
							} else if (canNotApplyAction) {
								if (dependency.action === INPUT_DEPENDENCY_ACTIONS.DISABLE) {
									sectionFieldControl.forEach((fieldControl: any) => {
										fieldControl.enable();
									});
									registrationFormField.config = {
										...registrationFormField.config,
										isReadOnly: false,
									};
								} else {
									sectionFieldControl.forEach((fieldControl: any) => {
										fieldControl.disable();
									});
									registrationFormField.config = {
										...registrationFormField.config,
										isReadOnly: true,
									};
								}
								registrationFormField.keyReference = Math.random();
							}
							break;
						case INPUT_DEPENDENCY_ACTIONS.SHOW:
						case INPUT_DEPENDENCY_ACTIONS.HIDE:
							if (canApplyAction) {
								// if affecting and affected in same composite group item
								if (
									typeof fieldData.mainCompositeFieldIndex !== 'undefined' &&
									fieldData.mainCompositeFieldIndex > -1
								) {
									sectionFieldControl.forEach((fieldControl: any, index: number) => {
										if (fieldData.mainCompositeFieldIndex === index) {
											fieldControl?.patchValue({
												isHidden:
													dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW ? false : true,
											});
										}
									});
								} else {
									dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW
										? (registrationFormField.isHidden = false)
										: (registrationFormField.isHidden = true);
								}

								registrationFormField.keyReference = Math.random();
							} else if (canNotApplyAction) {
								// if affecting and affected in same composite group item
								if (
									typeof fieldData.mainCompositeFieldIndex !== 'undefined' &&
									fieldData.mainCompositeFieldIndex > -1
								) {
									sectionFieldControl.forEach((fieldControl: any, index: number) => {
										if (fieldData.mainCompositeFieldIndex === index) {
											fieldControl?.patchValue({
												// if subFieldIndex > -1 then field in composite
												isHidden:
													dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW ? true : false,
											});
										}
									});
								} else {
									dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW
										? (registrationFormField.isHidden = true)
										: (registrationFormField.isHidden = false);
								}
								registrationFormField.keyReference = Math.random();
							}
							break;
						case INPUT_DEPENDENCY_ACTIONS.SET_VALUE:
							if (canApplyAction) {
								if (this.registrationFormStep) {
									registrationFormField.value = dependency.affected_field_value;
									registrationFormField.answer = dependency.affected_field_value;
								}
								sectionFieldControl.forEach((fieldControl: any) => {
									fieldControl?.patchValue({
										// if subFieldIndex > -1 then field in composite
										[targetFieldIndex[0].subFieldIndex > -1
											? targetFieldIndex[0].subField.key
											: targetFieldIndex[0].field.key]: dependency.affected_field_value,
									});
								});
								// registrationFormField.keyReference = Math.random();
							}
							break;
						case INPUT_DEPENDENCY_ACTIONS.GREATER_THAN:
						case INPUT_DEPENDENCY_ACTIONS.LESS_THAN:
							if (canApplyAction) {
								const startDate = new Date(
									fromNgbDateToDate(generateDateObject(affectingFieldTargetValue)),
								);

								// if affecting and affected in same composite group item
								if (
									typeof fieldData.mainCompositeFieldIndex !== 'undefined' &&
									fieldData.mainCompositeFieldIndex > -1
								) {
									sectionFieldControl.forEach((fieldControl: any, index: number) => {
										if (fieldData.mainCompositeFieldIndex === index) {
											fieldControl?.patchValue({
												[dependency.action === INPUT_DEPENDENCY_ACTIONS.GREATER_THAN
													? 'min'
													: 'max']:
													dependency.action === INPUT_DEPENDENCY_ACTIONS.GREATER_THAN
														? generateDateObject(startDate.setDate(startDate.getDate() + 2))
														: generateDateObject(startDate.setDate(startDate.getDate())),
											});
											if (registrationFormField) {
												registrationFormField.keyReference = Math.random();
											}
										}
									});
								} else {
									registrationFormField.validations = {
										...registrationFormField.validations,
										[dependency.action === INPUT_DEPENDENCY_ACTIONS.GREATER_THAN
											? 'min'
											: 'max']: generateDateObject(
											dependency.action === INPUT_DEPENDENCY_ACTIONS.GREATER_THAN
												? startDate.setDate(startDate.getDate() + 2)
												: startDate.setDate(startDate.getDate()),
										),
									};
									registrationFormField.keyReference = Math.random();
								}
							}
							break;
						case INPUT_DEPENDENCY_ACTIONS.MAX_IS_AFFECTING:
							if (canApplyAction) {
								const affectingFieldCurrentValue = fieldData.options?.find((option: any) => {
									return option._id === affectingFieldTargetValue;
								})?.option;

								// if the target affected field is number type and affecting field value is number than apply max order
								if (
									registrationFormField?.validations?.isFloat &&
									affectingFieldCurrentValue &&
									!isNaN(+affectingFieldCurrentValue)
								) {
									if (
										typeof fieldData.mainCompositeFieldIndex !== 'undefined' &&
										fieldData.mainCompositeFieldIndex > -1
									) {
										sectionFieldControl.forEach((fieldControl: any, index: number) => {
											if (fieldData.mainCompositeFieldIndex === index) {
												fieldControl?.patchValue({
													max: +affectingFieldCurrentValue,
												});
											}
										});
									} else {
										registrationFormField.validations = {
											...registrationFormField.validations,
											max: +affectingFieldCurrentValue,
										};
									}
									registrationFormField.keyReference = Math.random();
								}
								// if drop down value we need to apply max on order
								else if (registrationFormField?.dropdown_values_key) {
									this.listService
										.getItem(
											apiPaths.admin.dropdownValues[registrationFormField.dropdown_values_key],
											affectingFieldTargetValue as string,
											DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
										)
										.subscribe(data => {
											if (registrationFormField) {
												registrationFormField.config = {
													...registrationFormField.config,
													orderMaxLimit: data.order,
												};
												registrationFormField.keyReference = Math.random();
											}
										});
								}
							}
							break;
					}
				}
			}
		});
	}

	// to handle update case to fill values for composite fields
	generateSubFieldInput(
		sectionIndex: number,
		fieldIndex: number,
		subfield: DynamicInput,
		fieldKey: string,
		subFieldKey: string,
		compositeIndex: number,
	): DynamicInput {
		const subFieldControlValue = this.subFieldGroup(sectionIndex, fieldIndex, compositeIndex, fieldKey, subFieldKey)
			.value;

		if (subfield.type !== INPUT_BUILDER_TYPES.DATE && this.profileData[fieldKey]?.[compositeIndex]) {
			subfield.answer = this.profileData[fieldKey][compositeIndex][subFieldKey];
		} else if (
			subfield.type === INPUT_BUILDER_TYPES.DATE &&
			!Number.isNaN(subFieldControlValue?.[subFieldKey]?.year)
		) {
			subfield.answer = subFieldControlValue?.[subFieldKey];
		}

		if (subFieldControlValue?.max || subFieldControlValue?.min) {
			subfield.validations = {
				...subfield.validations,
				max: subFieldControlValue?.max,
				min: subFieldControlValue?.min,
			};
		}

		return subfield;
	}

	generateFieldFormControls(
		field: DynamicInput,
		sectionFieldsGroup: FormGroup[] = [],
		fieldKey: string,
	): FormGroup[] {
		sectionFieldsGroup.push(
			new FormGroup({
				id: new FormControl(field._id),
				key: new FormControl(fieldKey),
				type: new FormControl(field.type),
				[field.key as string]: field.children?.length
					? // if composite then create form array of form group for the fields
					  new FormArray(
							this.profileData[field.key as string]
								? this.profileData[field.key as string].map((compositeValue: any) => {
										return new FormGroup(
											this.generateCompositeFieldsControls(field, fieldKey, compositeValue),
										);
								  })
								: // init empty composite if no already filled values
								  [new FormGroup(this.generateCompositeFieldsControls(field, fieldKey))],
					  )
					: // if not composite generate form control
					field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
					? new FormArray([])
					: new FormControl(
							this.profileData[field.key as string] !== null &&
							this.profileData[field.key as string] !== undefined
								? this.generateCastFieldValue(this.profileData[field.key as string], field)
								: '',
							this.inputsGenerator.generateValidators({
								...field,
								controlType: undefined,
								subLabel: undefined,
								type: field.validations?.isFloat
									? 'number'
									: field.validations?.isEmail
									? 'email'
									: 'text',
								validation: field.validations,
							} as InputBase),
					  ),
			}),
		);

		return sectionFieldsGroup;
	}

	generateCompositeFieldsControls(field: DynamicInput, fieldKey: string, compositeValue: any | null = null): any {
		const compositeFieldsGroup: FormGroup | {} = {};
		field?.children?.forEach((subGroupItem: DynamicInput) => {
			compositeFieldsGroup[subGroupItem.key?.trim() as string] = new FormGroup({
				id: new FormControl(subGroupItem._id),
				key: new FormControl(fieldKey),
				subKey: new FormControl(subGroupItem.key),
				type: new FormControl(subGroupItem.type),
				isHidden: new FormControl(subGroupItem.isHidden),
				min: new FormControl(null),
				max: new FormControl(null),
				[subGroupItem.key as string]:
					subGroupItem.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
						? new FormArray([])
						: new FormControl(
								compositeValue !== null && compositeValue !== undefined
									? this.generateCastFieldValue(
											compositeValue[subGroupItem.key as string],
											subGroupItem,
									  )
									: '',
								this.inputsGenerator.generateValidators({
									...field,
									controlType: undefined,
									subLabel: undefined,
									type: field.validations?.isFloat
										? 'number'
										: field.validations?.isEmail
										? 'email'
										: 'text',
									validation: field.validations,
								} as InputBase),
						  ),
			});
		});

		return compositeFieldsGroup;
	}

	subFieldArrayOfGroup(sectionIndex: number, fieldIndex: number, fieldKey: string): FormArray {
		return this.sectionField(sectionIndex, fieldIndex)?.controls[fieldKey] as FormArray;
	}

	addMoreFields(sectionIndex: number, fieldIndex: number, fieldKey: string): void {
		const fieldControl: FormArray = this.sectionField(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
		const fieldSchema = this.registrationFormStep?.sections[sectionIndex]?.fields?.[fieldIndex];
		if (fieldSchema) {
			fieldControl.push(new FormGroup(this.generateCompositeFieldsControls(fieldSchema, fieldKey)));
		}
	}

	submit(): void {
		this.formGroup.markAllAsTouched();
		this.isSubmitDisabled = true;
		const formValues = this.registrationStepFormGroup.getRawValue();

		// format all dates to strings and dropdown list in multiple case
		formValues.sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: any) => {
				if (
					field.type === INPUT_BUILDER_TYPES.DATE ||
					field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
					field.type === COMPOSITE
				) {
					if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && Array.isArray(field[field.key])) {
						field[field.key].forEach((option: any, index: number) => {
							field[field.key][index] = option.label ? option.label : option;
						});
					} else if (Array.isArray(field[field.key])) {
						field[field.key].forEach((subField: any) => {
							if (subField) {
								Object.keys(subField).forEach((subFieldKey: string) => {
									if (subField[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
										subField[subFieldKey][subFieldKey] = yearMonthDay(
											subField[subFieldKey][subFieldKey],
										);
									} else if (
										subField[subFieldKey].type === INPUT_BUILDER_TYPES.DROPDOWN_LIST &&
										Array.isArray(subField[subFieldKey][subFieldKey])
									) {
										subField[subFieldKey][subFieldKey]?.forEach((option: any, index: number) => {
											subField[subFieldKey][subFieldKey][index] = option.label
												? option.label
												: option;
										});
									}
								});
							}
						});
					} else {
						Object.keys(field).forEach((fieldKey: string) => {
							field[fieldKey] = yearMonthDay(field[fieldKey]);
						});
					}
				}
			});
		});

		this.registrationFormService.submitRegistrationFormStep(formValues).subscribe(
			(data: Profile) => {
				if (!data.completed) {
					this.activeStepNumber = data.complete_step;
					this.registrationStepFormGroup.setControl('sections', new FormArray([]));
					this.getRegistrationFormData();
				} else {
					const userData = this.currentUserService.getUserData();
					userData.user.completed = data.completed;
					this.currentUserService.setUserData(userData, true);
					this.navigateToProfile();
				}
				this.isSubmitDisabled = false;
			},
			() => {
				this.isSubmitDisabled = false;
			},
		);
	}

	deleteCompositeField(
		field: any,
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number,
		fieldKey: string,
	): void {
		const fieldControl: FormArray = this.sectionField(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_you_want_to_delete',
			{
				label: field.label,
			},
		);
		modalReference.result.then(
			() => {
				fieldControl.removeAt(mainCompositeFieldIndex);
			},
			() => {},
		);
	}

	getCountryId(sectionIndex: number, fieldIndex: number = -1, mainCompositeFieldIndex: number = -1): string {
		const fieldsGroup =
			mainCompositeFieldIndex >= 0
				? this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex].children
				: this.registrationFormStep?.sections[sectionIndex].fields;
		const countryIndex = fieldsGroup?.findIndex((field: DynamicInput) => {
			return field.dropdown_values_key === DROPDOWN_VALUES.COUNTRIES;
		});

		if (typeof countryIndex !== 'undefined' && countryIndex > -1) {
			// find related country in composite
			if (fieldIndex > -1) {
				const selectedCountry = this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex].children?.[
					countryIndex as number
				];
				if (selectedCountry) {
					const fieldKey = this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex].key;
					const subFieldValue = this.subFieldGroup(
						sectionIndex,
						fieldIndex,
						mainCompositeFieldIndex as number,
						fieldKey as string,
						selectedCountry.key,
					)?.controls[selectedCountry.key].value;

					return subFieldValue ? (subFieldValue._id ? subFieldValue._id : subFieldValue) : '';
				}
			} else {
				// related country in flat fields
				const selectedCountry = this.registrationFormStep?.sections[sectionIndex].fields[
					countryIndex as number
				];
				if (selectedCountry) {
					return this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key].value
						? this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key].value
								._id
							? this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key]
									.value._id
							: this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key]
									.value
						: '';
				}
			}
			return '';
		} else {
			return '';
		}
	}

	onViewAllJobsClick(): void {
		if (this.formGroup?.dirty) {
			const modal = this.modalService.open(ModalComponent);
			modal.componentInstance.body = this.translateService.instant('job_seeker.redirect_to_all_jobs_message');
			modal.result.then(
				() => {
					this.redirectToAllJobsPage();
				},
				() => {},
			);
		} else {
			this.redirectToAllJobsPage();
		}
	}

	redirectToAllJobsPage(): void {
		this.router.navigate(['/jobs']);
	}

	back(): void {
		this.registrationStepFormGroup.setControl('sections', new FormArray([]));
		this.getRegistrationFormData(this.formActionTypes.back);
	}
}
