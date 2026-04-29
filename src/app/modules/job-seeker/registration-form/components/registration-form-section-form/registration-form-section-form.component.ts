import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Dependency, DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { fromNgbDateToDate, generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal, NgbPopover } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import {
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	INPUT_BUILDER_TYPES,
	INPUT_DEPENDENCY_ACTIONS,
	INPUT_DEPENDENCY_CONDITIONS,
} from '@shared/constants/inputs';
import { COMPOSITE, FORM_STATUS, NOW } from '@shared/constants/general';
import { isNotNullable, objectDeepCopy } from '@shared/utilities/object';
import { Item } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-registration-form-section-form',
	templateUrl: './registration-form-section-form.component.html',
	styleUrls: ['./registration-form-section-form.component.scss'],
})
export class RegistrationFormSectionFormComponent implements OnInit {
	@Input() registrationSection!: RegistrationFormSection;
	@Input() formSections!: RegistrationFormSection[];
	@Input() registrationFormStep: RegistrationFormStep | undefined;
	@Input() sectionIndex!: number;
	@Input() activeFieldIndex = -1; // will be used in case just we need to show one field in the section like profile case
	@Input() activeStepNumber = 1;
	@Input() profileData!: Profile | {};
	@Input() sectionsFormArray: FormArray = new FormArray([]);
	@Input() showMainTitles = true;
	@Input() showSectionsTitle = true;
	@Input() showCompositeWrapper = true;
	@Input() isDraftRegistration = false;
	// TODO:: to be removed "temporary solution for fix block tel # until convert all profile to dynamic"
	@Input() acceptMultiplePhoneControl = true;
	@Input() websiteSettings: any;
	@Input() withTranslationPrefix = true;
	@Input() isDisabled = false;
	@Input() assignDefaultValuesFromTechnicalSettings = true;
	@Input() addReferenceCheck = false;
	@Output() uploadStarted: EventEmitter<any> = new EventEmitter();
	@Output() uploadEnded: EventEmitter<any> = new EventEmitter();
	FORM_STATUS = FORM_STATUS;
	initialFormSections: RegistrationFormSection[] = [];
	fromIntegration: Set<string> = new Set();

	constructor(
		public modalService: NgbModal,
		private translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		private listService: ListService,
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.initFromIntegration();
		this.setInitialFormSections();
		this.renderStepSectionsForm();
	}

	private initFromIntegration(): void {
		if ('from_integration' in this.profileData) {
			const data = this.profileData as Profile;
			this.fromIntegration = new Set(data.from_integration);
		}
	}

	setInitialFormSections(): void {
		this.initialFormSections = objectDeepCopy(this.registrationFormStep?.sections || []);
	}

	section(sectionIndex: number): FormGroup {
		return this.sectionsFormArray.controls[sectionIndex] as FormGroup;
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
		const sectionFieldsGroup: FormGroup = this.sectionField(sectionIndex, fieldIndex)?.controls[
			fieldKey
		] as FormGroup;
		const fieldsGroup: FormGroup = sectionFieldsGroup?.controls[mainCompositeFieldIndex] as FormGroup;
		return fieldsGroup?.controls[subFieldKey] as FormGroup;
	}

	subFieldArrayOfGroup(sectionIndex: number, fieldIndex: number, fieldKey: string): FormArray {
		return this.sectionField(sectionIndex, fieldIndex)?.controls[fieldKey] as FormArray;
	}

	renderStepSectionsForm(): void {
		let sectionFieldsGroup: FormGroup[] = [];
		const {
			jobseeker_sector,
			jobseeker_nationality,
			jobseeker_country_of_residence,
			job_seeker_preferred_currency,
		} = this.websiteSettings?.default_values || {};
		// loop on sections fields schema to generate the form
		this.registrationSection?.fields?.forEach((field: DynamicInput) => {
			// if no value for field and there is a default value in field then init the field with the default
			if (field.default_value && !this.profileData[field.key] && !this.isDraftRegistration) {
				field.value = field.default_value;
				field.answer = [field.default_value];
			}
			// if no value for field and there is default value for sector then init the field with the default
			else if (
				this.assignDefaultValuesFromTechnicalSettings &&
				field.dropdown_values_key === DROPDOWN_VALUES.SECTORS &&
				!this.profileData[field.key] &&
				!this.isDraftRegistration &&
				jobseeker_sector
			) {
				const jobSeekerSectorId = jobseeker_sector?._id;
				field.value = field.answer = jobSeekerSectorId;
			} else if (
				this.assignDefaultValuesFromTechnicalSettings &&
				field.dropdown_values_key === DROPDOWN_VALUES.CURRENCIES &&
				!this.profileData[field.key] &&
				!this.isDraftRegistration &&
				job_seeker_preferred_currency
			) {
				field.value = field.answer = job_seeker_preferred_currency?._id;
			}
			// if no value for field and there is default value for nationality then init the field with the default
			else if (
				this.assignDefaultValuesFromTechnicalSettings &&
				field.dropdown_values_key === DROPDOWN_VALUES.NATIONALITIES &&
				!this.profileData[field.key] &&
				!this.isDraftRegistration &&
				jobseeker_nationality
			) {
				const jobSeekerNationalityId = jobseeker_nationality?._id;
				field.value = field.answer = jobSeekerNationalityId;
			}
			// if no value for field and there is default value for country then init the field with the default
			else if (
				this.assignDefaultValuesFromTechnicalSettings &&
				field.dropdown_values_key === DROPDOWN_VALUES.COUNTRIES &&
				!this.profileData[field.key] &&
				!this.isDraftRegistration &&
				jobseeker_country_of_residence
			) {
				const jobSeekerCountryOfResidenceId = jobseeker_country_of_residence?._id;
				field.value = field.answer = jobSeekerCountryOfResidenceId;
			} else {
				const dynamicInputValue = this.inputsGenerator.getDynamicInputValue(this.profileData[field.key], field);
				field.value = field.answer = dynamicInputValue;
			}

			if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES) {
				if (field.multiple) {
					field.config = {
						...field.config,
						currentOption: this.profileData[field.key]?.map((item: Option) => {
							return {
								key: item._id,
								value: item.option,
							};
						}),
					};
				} else {
					field.config = {
						...field.config,
						currentOption: {
							key: this.profileData[field.key]?._id,
							value: this.profileData[field.key]?.job_seeker,
						},
					};
				}
			}

			if (field.children?.length) {
				field.children.forEach((compositeField: DynamicInput) => {
					if (compositeField?.config?.is_disabled_from_integration) {
						compositeField.config.isDisabled = this.isFieldDisabledFromIntegration({
							field: compositeField,
						});
					}

					const fieldValue = this.inputsGenerator.getDynamicInputValue(
						this.profileData[compositeField.key],
						compositeField,
					);

					if (compositeField.default_value && !fieldValue && !this.isDraftRegistration) {
						compositeField.value = compositeField.default_value;
						compositeField.answer = [compositeField.default_value];
					} else {
						compositeField.value = fieldValue;
						compositeField.answer = fieldValue;
					}
				});
				// will handle field dont have children
			} else if (field?.config?.is_disabled_from_integration) {
				field.config.isDisabled = this.isFieldDisabledFromIntegration({ field });
			}

			sectionFieldsGroup = [...this.generateFieldFormControls(field, sectionFieldsGroup, field.key)];
		});

		// if field already defined in schema form array don't add it again like fields in profile modal case
		if (this.activeFieldIndex === -1) {
			this.sectionsFormArray.push(
				new FormGroup({
					id: new FormControl(this.registrationSection._id),
					title: new FormControl(this.registrationSection.title),
					fields: new FormArray(sectionFieldsGroup),
				}),
			);
		}

		// delay apply dependencies till the form controls stabilized
		setTimeout(() => {
			// formSections in reg just for the step in profile contains all sections
			const completeStep = (this.profileData as Profile)?.complete_step ?? 0;
			const isInPreviousStep = this.activeStepNumber <= completeStep;
			this.applyDependencies(this.formSections, !isInPreviousStep);
		});
	}

	getCountryId(sectionIndex: number, fieldIndex: number = -1, mainCompositeFieldIndex: number = -1): string {
		const fieldsGroup =
			mainCompositeFieldIndex >= 0
				? this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex]?.children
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
					return this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key]?.value
						? this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key]?.value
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

	checkboxUpdated($event: any, mainCompositeFieldIndex: number = -1): void {
		if ($event.input?.dependency?.length) {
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
		let value = $event.event.id;
		value = Array.isArray(value) && !value?.length ? undefined : value;

		if ($event.input?.dependency?.length) {
			const data = {
				dependency: $event.input.dependency,
				inputType: $event.input.type,
				value, // value of current input
				options: $event.input.options,
				mainCompositeFieldIndex,
			};
			this.fieldUpdated(data);
		}

		if (this.registrationFormStep && mainCompositeFieldIndex === -1) {
			this.registrationFormStep.sections[sectionIndex].fields[fieldIndex].answer = $event.event.id;
		}
	}

	applyDependencies(formSections: RegistrationFormSection[], isOnFirstLoad: boolean): void {
		formSections.forEach((section: RegistrationFormSection) => {
			const currentSectionIndexInStep =
				this.registrationFormStep?.sections?.findIndex(
					(stepSection: RegistrationFormSection) => stepSection._id === section._id,
				) ?? -1;
			section.fields.forEach((field: DynamicInput, fieldIndex: number) => {
				// add empty default composite item if no item already added in composite
				if (
					currentSectionIndexInStep !== -1 &&
					field.type === COMPOSITE &&
					!this.subFieldArrayOfGroup(currentSectionIndexInStep, fieldIndex, field.key)?.value?.length
				) {
					this.addMoreFields(currentSectionIndexInStep, fieldIndex, field.key);
				}

				if (field.type !== COMPOSITE && field.dependency?.length) {
					this.fieldUpdated(
						{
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
							mainCompositeFieldIndex: -1,
						},
						isOnFirstLoad && currentSectionIndexInStep !== -1,
					);
				}
				if (field.type === COMPOSITE) {
					// if no values init one empty item value
					if (typeof field.value === 'undefined') {
						field.value = [''];
					}
					field?.value?.forEach((_: any, mainCompositeFieldIndex: number) => {
						field.children?.forEach((compositeField: DynamicInput) => {
							if (compositeField.dependency?.length) {
								this.fieldUpdated(
									{
										dependency: compositeField.dependency,
										checkboxTargetValue:
											field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
												? compositeField.value.length
													? compositeField.value[0]
													: null
												: undefined,
										inputType: compositeField.type,
										value: this.subFieldGroup(
											currentSectionIndexInStep,
											fieldIndex,
											mainCompositeFieldIndex,
											field.key,
											compositeField.key,
										)?.value?.[compositeField.key], // value of current input,
										options: compositeField.options,
										mainCompositeFieldIndex,
									},
									isOnFirstLoad && currentSectionIndexInStep !== -1,
								);
							}
						});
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
					if (field?.children?.length) {
						subFieldIndex = field.children.findIndex((subField: DynamicInput) => {
							//HYR-9931 added key because id could be changed from backend  , this one is applied STC Client.
							return (subField._id || subField?.key) === targetInputId;
						});
					}
					//HYR-9931 added .key because the id could be changed from backend , this one is applied to STC Client. to add dependency for composites in onboarding stage
					return (field._id || field?.key) === targetInputId || subFieldIndex > -1;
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
		return field[subFieldKey]?.isHiddenByCompoField;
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

		subfield.validations = {
			...subfield.validations,
			...(isNotNullable(subFieldControlValue?.max) && { max: subFieldControlValue?.max }),
			...(isNotNullable(subFieldControlValue?.min) && { min: subFieldControlValue?.min }),
			exists: subFieldControlValue.isRequired,
		};

		// if is new then no value
		if (subFieldControlValue.isNew) {
			subfield.answer =
				subfield?.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES && subFieldKey
					? subFieldControlValue?.[subFieldKey]
					: undefined;
			return subfield;
		}

		if (subfield.type !== INPUT_BUILDER_TYPES.DATE && this.profileData[fieldKey]?.[compositeIndex]) {
			const subfieldValue = this.profileData[fieldKey][compositeIndex][subFieldKey];
			const isDropdownType = [INPUT_BUILDER_TYPES.DROPDOWN_LIST, INPUT_BUILDER_TYPES.DROPDOWN_VALUES].includes(
				subfield.type,
			);
			if (isDropdownType && subfield.multiple && subfieldValue) {
				subfield.answer = subfieldValue?.map((item: Item) => {
					return item?._id || item;
				});
			} else if (subfieldValue?._id) {
				subfield.answer = subfieldValue._id;
			} else {
				subfield.answer = subfieldValue;
			}
		} else if (
			subfield.type === INPUT_BUILDER_TYPES.DATE &&
			!Number.isNaN(subFieldControlValue?.[subFieldKey]?.year)
		) {
			subfield.answer = subFieldControlValue?.[subFieldKey];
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
								? this.inputsGenerator.getDynamicInputValue(
										this.profileData[field.key as string],
										field,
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
			}),
		);

		return sectionFieldsGroup;
	}

	generateCompositeFieldsControls(
		field: DynamicInput,
		fieldKey: string,
		compositeValue: any | null = null,
		formGroup?: FormGroup,
	): any {
		const compositeFieldsGroup: FormGroup | {} = {};
		field?.children?.forEach((subGroupItem: DynamicInput) => {
			const generatedValidators = this.inputsGenerator.generateValidators({
				...field,
				config: { ...field.config, ...subGroupItem.config },
				controlType: undefined,
				subLabel: undefined,
				type: subGroupItem.validations?.isFloat
					? 'number'
					: subGroupItem.validations?.isEmail
					? 'email'
					: 'text',
				validation: { ...subGroupItem.validations },
			} as InputBase);
			compositeFieldsGroup[subGroupItem.key?.trim() as string] = new FormGroup({
				id: new FormControl(subGroupItem._id),
				key: new FormControl(fieldKey),
				subKey: new FormControl(subGroupItem.key),
				type: new FormControl(subGroupItem.type),
				isHiddenByCompoField: new FormControl(subGroupItem.isHiddenByCompoField),
				isRequired: new FormControl(subGroupItem.validations?.exists),
				min: new FormControl(null),
				max: new FormControl(null),
				isNew: new FormControl(
					(formGroup?.controls?.[subGroupItem.key] as FormGroup)?.controls?.isNew?.value ?? null,
				),
				validatorsList: new FormControl(generatedValidators),
				[subGroupItem.key as string]:
					subGroupItem.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
						? new FormArray([], generatedValidators)
						: new FormControl(
								compositeValue !== null && compositeValue !== undefined
									? this.inputsGenerator.getDynamicInputValue(
											compositeValue[subGroupItem.key as string],
											subGroupItem,
									  )
									: this.inputsGenerator.getDynamicInputValue(subGroupItem.answer, subGroupItem),
								generatedValidators,
						  ),
			});
		});
		return compositeFieldsGroup;
	}

	addMoreFields(sectionIndex: number, fieldIndex: number, fieldKey: string): void {
		const fieldControl: FormArray = this.sectionField(sectionIndex, fieldIndex)?.controls[fieldKey] as FormArray;
		const fieldSchema = this.initialFormSections?.[sectionIndex]?.fields?.[fieldIndex];
		const fieldGroup: FormGroup = fieldControl?.controls?.[fieldControl.controls.length - 1] as FormGroup;
		fieldSchema?.children?.forEach((compositeField: DynamicInput) => {
			fieldGroup?.controls?.[compositeField.key]?.patchValue({ isNew: true });
			compositeField.answer = undefined;
		});
		if (fieldSchema) {
			fieldControl?.push(
				new FormGroup(this.generateCompositeFieldsControls(fieldSchema, fieldKey, null, fieldGroup)),
			);

			this.applyDependenciesOnNewAddedCompositeField({
				compositeInput: fieldSchema,
				index: fieldControl.length - 1,
			});
		}
	}

	applyDependenciesOnNewAddedCompositeField({
		compositeInput,
		index = -1,
	}: {
		compositeInput: DynamicInput;
		index: number;
	}): void {
		compositeInput?.children?.forEach(({ dependency, type, value, options }: DynamicInput) => {
			if (dependency?.length) {
				this.fieldUpdated({
					dependency,
					checkboxTargetValue:
						type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES ? (value.length ? value[0] : null) : undefined,
					inputType: type,
					value: '',
					options,
					mainCompositeFieldIndex: index,
				});
			}
		});
	}

	deleteCompositeField(
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number,
		fieldKey: string,
	): void {
		const fieldControl: FormArray = this.sectionField(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_you_want_to_delete_this',
		);
		modalReference.result.then(
			() => {
				fieldControl.removeAt(mainCompositeFieldIndex);
				if (this.addReferenceCheck) {
					this.ref.markForCheck();
				}
			},
			() => {},
		);
	}

	// to handle all dependency cases with all its actions
	fieldUpdated(
		fieldData: {
			dependency: Dependency[];
			checkboxTargetValue?: any;
			inputType: string;
			value: string | string[];
			options?: any[];
			mainCompositeFieldIndex?: number;
		},
		isOnFirstLoad = false,
	): void {
		let applyCheckboxAction = true;
		fieldData.dependency?.forEach((dependency: Dependency) => {
			const targetFieldIndex = this.getAffectField(dependency.affected_field);
			// affected field
			let registrationFormField = this.registrationFormStep?.sections[targetFieldIndex[0]?.sectionIndex]?.fields[
				targetFieldIndex[0].fieldIndex
			];

			// affected control
			const sectionFieldControl: any[] = [];
			// get target affected field in composite
			if (targetFieldIndex[0]?.subFieldIndex > -1) {
				const arrayTargetControl: FormArray = this.sectionField(
					targetFieldIndex[0]?.sectionIndex,
					targetFieldIndex[0]?.fieldIndex,
				).controls[targetFieldIndex[0]?.field.key] as FormArray;
				arrayTargetControl?.controls.forEach((_, arrayItemIndex: number) => {
					sectionFieldControl?.push(
						this.subFieldGroup(
							targetFieldIndex[0]?.sectionIndex,
							targetFieldIndex[0]?.fieldIndex,
							arrayItemIndex,
							targetFieldIndex[0]?.field.key,
							targetFieldIndex[0]?.field.children[targetFieldIndex[0].subFieldIndex].key,
						),
					);
				});

				// affected field
				registrationFormField = this.registrationFormStep?.sections[targetFieldIndex[0].sectionIndex].fields[
					targetFieldIndex[0].fieldIndex
				]?.children?.[targetFieldIndex[0].subFieldIndex];
				// get target affected field outside composite
			} else {
				sectionFieldControl?.push(
					this.sectionField(targetFieldIndex[0]?.sectionIndex, targetFieldIndex[0]?.fieldIndex),
				);
			}

			let otherFieldToBeEqualedValue: any = [];
			if (dependency.other_field_to_be_equaled) {
				const otherFieldToBeEqualed = this.getAffectField(dependency.other_field_to_be_equaled);
				let otherFieldToBeEqualedControl = null;

				const { sectionIndex, fieldIndex, field, subFieldIndex, subField } = otherFieldToBeEqualed?.[0] || {};

				// composite case
				if (subFieldIndex > -1) {
					otherFieldToBeEqualedControl = this.subFieldGroup(
						sectionIndex,
						fieldIndex,
						fieldData?.mainCompositeFieldIndex ?? -1,
						field.key,
						field.children[subFieldIndex].key,
					);

					otherFieldToBeEqualedValue = otherFieldToBeEqualedControl?.value[subField.key];

					// normal field case
				} else {
					otherFieldToBeEqualedControl = this.sectionField(sectionIndex, fieldIndex);

					otherFieldToBeEqualedValue = otherFieldToBeEqualedControl?.value[field.key];
				}
			}

			if (fieldData.inputType === INPUT_BUILDER_TYPES.DATE) {
				const today = yearMonthDay(generateDateObject(new Date()));
				dependency.affecting_field_value = dependency.affecting_field_value.map((item: string) => {
					return item === NOW ? today : item;
				});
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
								sectionFieldControl.forEach((fieldControl: FormGroup, index: number) => {
									if (
										(fieldData.mainCompositeFieldIndex === -1 ||
											fieldData.mainCompositeFieldIndex === index) &&
										registrationFormField?.key &&
										fieldControl.controls?.[registrationFormField.key]
									) {
										const isRequired = dependency.action !== INPUT_DEPENDENCY_ACTIONS.OPTIONAL;
										isRequired
											? fieldControl.controls[registrationFormField?.key].setValidators([
													Validators.required,
											  ])
											: fieldControl.controls[registrationFormField?.key].removeValidators([
													Validators.required,
											  ]);
										fieldControl?.patchValue({
											isRequired,
										});
										fieldControl.controls[registrationFormField?.key].updateValueAndValidity();
										if (registrationFormField.validations) {
											registrationFormField.validations.exists = isRequired;
										}
									}
								});
								registrationFormField.keyReference = Math.random();
							} else if (canNotApplyAction) {
								sectionFieldControl.forEach((fieldControl: FormGroup, index: number) => {
									if (
										(fieldData.mainCompositeFieldIndex === -1 ||
											fieldData.mainCompositeFieldIndex === index) &&
										registrationFormField?.key &&
										fieldControl.controls?.[registrationFormField.key]
									) {
										const isRequired = dependency.action === INPUT_DEPENDENCY_ACTIONS.OPTIONAL;
										isRequired
											? fieldControl.controls[registrationFormField?.key].setValidators([
													Validators.required,
											  ])
											: fieldControl.controls[registrationFormField?.key].removeValidators([
													Validators.required,
											  ]);

										fieldControl?.patchValue({
											isRequired,
										});
										fieldControl.controls[registrationFormField?.key].updateValueAndValidity();
										if (registrationFormField.validations) {
											registrationFormField.validations.exists = isRequired;
										}
									}
								});
								registrationFormField.keyReference = Math.random();
							}
							break;

						case INPUT_DEPENDENCY_ACTIONS.DISABLE:
						case INPUT_DEPENDENCY_ACTIONS.ENABLE:
							if (canApplyAction && !isOnFirstLoad) {
								if (dependency.action === INPUT_DEPENDENCY_ACTIONS.DISABLE) {
									sectionFieldControl.forEach((fieldControl: any, index: number) => {
										// for composite fields
										if (
											typeof fieldData.mainCompositeFieldIndex !== 'undefined' &&
											fieldData.mainCompositeFieldIndex > -1 &&
											fieldData.mainCompositeFieldIndex === index
										) {
											fieldControl.disable();
										}
										// for flat fields not composite children
										else if (fieldData.mainCompositeFieldIndex === -1 && registrationFormField) {
											fieldControl.disable();
											registrationFormField.config = {
												...registrationFormField.config,
												isReadOnly: true,
											};
											registrationFormField.keyReference = Math.random();
										}
									});
								} else {
									sectionFieldControl.forEach((fieldControl: any) => {
										fieldControl.enable();
									});
									registrationFormField.config = {
										...registrationFormField.config,
										isReadOnly: false,
									};
									registrationFormField.keyReference = Math.random();
								}
							} else if (canNotApplyAction && !isOnFirstLoad) {
								if (dependency.action === INPUT_DEPENDENCY_ACTIONS.DISABLE) {
									sectionFieldControl.forEach((fieldControl: any, index: number) => {
										// for composite fields
										if (
											typeof fieldData.mainCompositeFieldIndex !== 'undefined' &&
											fieldData.mainCompositeFieldIndex > -1 &&
											fieldData.mainCompositeFieldIndex === index
										) {
											fieldControl.enable();
										}
										// for flat fields not composite children
										else if (fieldData.mainCompositeFieldIndex === -1 && registrationFormField) {
											fieldControl.enable();
											registrationFormField.config = {
												...registrationFormField.config,
												isReadOnly: false,
											};
											registrationFormField.keyReference = Math.random();
										}
									});
								} else {
									sectionFieldControl.forEach((fieldControl: any, index: number) => {
										if (
											typeof fieldData.mainCompositeFieldIndex !== 'undefined' &&
											fieldData.mainCompositeFieldIndex > -1 &&
											fieldData.mainCompositeFieldIndex === index
										) {
											fieldControl.disable();
										} else if (fieldData.mainCompositeFieldIndex === -1 && registrationFormField) {
											fieldControl.disable();
											registrationFormField.config = {
												...registrationFormField.config,
												isReadOnly: true,
											};
											registrationFormField.keyReference = Math.random();
										}
									});
								}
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
												isHiddenByCompoField:
													dependency.action !== INPUT_DEPENDENCY_ACTIONS.SHOW,
												...(dependency.action !== INPUT_DEPENDENCY_ACTIONS.SHOW && {
													[fieldControl?.value?.subKey]: null,
												}),
												...(dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW && {
													isNew: true,
												}),
											});
											if (dependency.action !== INPUT_DEPENDENCY_ACTIONS.SHOW) {
												fieldControl.controls?.[fieldControl.value.subKey].clearValidators();
												fieldControl.controls?.[
													fieldControl.value.subKey
												].updateValueAndValidity();
											} else {
												fieldControl.controls?.[fieldControl.value.subKey].setValidators(
													fieldControl.value.validatorsList,
												);
												fieldControl.controls?.[
													fieldControl.value.subKey
												].updateValueAndValidity();
											}
										}
									});
								} else {
									const { sectionIndex, fieldIndex } = targetFieldIndex?.[0];
									const control = this.sectionField(sectionIndex, fieldIndex).controls?.[
										registrationFormField.key
									];
									if (dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW) {
										registrationFormField.isHidden = false;
										control?.patchValue(this.profileData[registrationFormField.key]);
									} else {
										registrationFormField.isHidden = true;
										control?.patchValue(null);
										registrationFormField.answer = undefined;
									}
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
												isHiddenByCompoField:
													dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW,
												...(dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW && {
													[fieldControl?.value?.subKey]: null,
												}),
												...(dependency.action !== INPUT_DEPENDENCY_ACTIONS.SHOW && {
													isNew: true,
												}),
											});
											if (dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW) {
												fieldControl.controls?.[fieldControl.value.subKey].clearValidators();
												fieldControl.controls?.[
													fieldControl.value.subKey
												].updateValueAndValidity();
											} else {
												fieldControl.controls?.[fieldControl.value.subKey].setValidators(
													fieldControl.value.validatorsList,
												);
												fieldControl.controls?.[
													fieldControl.value.subKey
												].updateValueAndValidity();
											}
										}
									});
								} else {
									if (dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW) {
										registrationFormField.isHidden = true;
										this.sectionField(
											targetFieldIndex[0]?.sectionIndex,
											targetFieldIndex[0].fieldIndex,
										).controls?.[registrationFormField.key]?.patchValue(null);
										registrationFormField.answer = undefined;
									} else {
										registrationFormField.isHidden = false;
									}
								}
								registrationFormField.keyReference = Math.random();
							}
							break;
						case INPUT_DEPENDENCY_ACTIONS.SET_VALUE:
							if (canApplyAction && !isOnFirstLoad) {
								if (this.registrationFormStep) {
									registrationFormField.value = dependency.affected_field_value;
									registrationFormField.answer = dependency.affected_field_value;
								}
								sectionFieldControl.forEach((fieldControl: any, index: number) => {
									if (
										fieldData.mainCompositeFieldIndex === index ||
										fieldData.mainCompositeFieldIndex === -1 // For non composite fields
									) {
										const affectedFieldValue =
											registrationFormField?.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES
												? registrationFormField?.options?.find(
														item => item._id === dependency.affected_field_value,
												  )?.option
												: dependency.affected_field_value;
										fieldControl?.patchValue({
											// if subFieldIndex > -1 then field in composite
											[targetFieldIndex[0].subFieldIndex > -1
												? targetFieldIndex[0].subField.key
												: targetFieldIndex[0].field.key]: affectedFieldValue,
										});
									}
								});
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
									return (
										option._id === affectingFieldTargetValue ||
										option.option === affectingFieldTargetValue
									);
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
											!!registrationFormField.config?.withDeleted,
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

	canShowRequiredAsterisk(inputs?: DynamicInput[]): boolean {
		return !!inputs?.some(input => input?.validations?.exists);
	}

	toggleDisabledButtonPopOver({ popover, name }: { popover: NgbPopover; name: string }) {
		if (popover.isOpen()) {
			popover.close();
		} else {
			popover.open({ name });
		}
	}

	isFieldDisabledFromIntegration({ field }: { field: DynamicInput }): boolean {
		return this.fromIntegration.has(field.key) || false;
	}
}
