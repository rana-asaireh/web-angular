import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Dependency, DynamicInput } from '@shared/models/dynamic-input.model';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { yearMonthDay } from '@shared/utilities/dates';
import { COMPOSITE } from '@shared/constants/general';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { objectDeepCopy } from '@shared/utilities/object';

@Component({
	selector: 'hyr-form-builder-step-template',
	templateUrl: './form-builder-step-template.component.html',
	styleUrls: ['./form-builder-step-template.component.scss'],
})
export class FormBuilderStepTemplateComponent implements OnInit {
	@Input() formStepSections!: RegistrationFormSection[];
	@Input() registrationFormSteps!: RegistrationFormStep[];
	@Input() mainRegistrationFormGroup: FormGroup = new FormGroup({});
	@Input() formSectionArray!: FormArray;
	@Input() activeStepNumber = 0;
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();
	@Output() addNewSectionButtonClicked = new EventEmitter<any>();
	@Output() removeSectionClicked = new EventEmitter<any>();
	@Output() moveUpSectionClicked = new EventEmitter<any>();
	@Output() moveDownSectionClicked = new EventEmitter<any>();
	@Output() sectionUpdated = new EventEmitter<any>();
	@Output() dragStarted = new EventEmitter<any>();
	inputBuilderTypes = INPUT_BUILDER_TYPES;
	sectionTitle: DynamicInput = {
		key: 'sectionTitle',
		label: '',
		placeholder: 'settings.form_builder.section_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			min: 2,
		},
		config: {
			hideTopLabel: true,
		},
	};
	multiple: DynamicInput = {
		key: 'multiple',
		label: 'settings.form_builder.multiple',
		validations: {
			exists: true,
		},
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	moveTypes = {
		INTERNAL: 'internal',
		EXTERNAL: 'external',
	};

	constructor(
		public modalService: NgbModal,
		private translateService: TranslateService,
		private inputBuilderService: InputBuilderService,
	) {}

	sectionsArray(index: number): FormGroup {
		return this.formSectionArray.controls[index] as FormGroup;
	}

	sectionFieldsArray(sectionIndex: number): FormArray {
		return this.sectionsArray(sectionIndex)?.controls.fieldsGroup as FormArray;
	}

	fieldGroup(sectionIndex: number, fieldIndex: number): FormGroup {
		return this.sectionFieldsArray(sectionIndex).controls[fieldIndex] as FormGroup;
	}

	ngOnInit(): void {
		this.syncFieldData();
	}

	dropItemInTemplateSection($event: any): void {
		this.resetFieldFormGroupArray();
		this.itemDroppedInFormTemplateSection.emit($event);
		this.syncFieldData();
	}

	moveField($event: any): void {
		// reInit the fields arrays with the new order multiple values
		this.sectionsArray($event.sectionIndex).addControl('fieldsGroup', new FormArray([]));
		this.itemMoved.emit($event);
		this.sectionFieldsArray($event.sectionIndex).clear();
		$event.list?.forEach((field: DynamicInput) => {
			this.sectionFieldsArray($event.sectionIndex)?.push(
				new FormGroup({ multiple: new FormControl(field.multiple) }),
			);
		});
	}

	resetFieldFormGroupArray(): void {
		// Reset fieldsGroup array when action like [reorder, delete field, drop field]
		this.formStepSections.forEach((_, sectionIndex: number) => {
			if (this.sectionFieldsArray(sectionIndex)) {
				this.sectionsArray(sectionIndex).removeControl('fieldsGroup');
			}
		});
	}

	syncFieldData(): void {
		this.formStepSections.forEach((section: RegistrationFormSection, sectionIndex: number) => {
			this.sectionsArray(sectionIndex).addControl('fieldsGroup', new FormArray([]));
			section.fields?.forEach((field: DynamicInput) => {
				this.sectionFieldsArray(sectionIndex).push(
					new FormGroup({ multiple: new FormControl(field.multiple) }),
				);
			});
		});
	}

	showInputConfigModal(
		field: DynamicInput,
		sectionIndex: number,
		fieldIndex: number,
		subFieldIndex: number = -1,
		mainParentComposite: DynamicInput | null = null,
	): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			centered: true,
			size: 'lg',
		});

		// generate list of step fields
		const fieldsList: any = [];
		this.registrationFormSteps.slice(this.activeStepNumber).forEach((step: RegistrationFormStep) => {
			step?.sections?.forEach((sections: RegistrationFormSection) => {
				sections.fields.forEach((formField: DynamicInput) => {
					// get form fields expect the selected one
					if (field._id !== formField._id) {
						// if current field to be edited not in composite then add the external field outside composite
						if (subFieldIndex === -1) {
							fieldsList.push({
								_id: formField._id,
								label: formField.label,
								option: formField.label,
								options: formField.options,
								type: formField.validations?.isFloat
									? 'number'
									: formField.validations?.isEmail
									? 'email'
									: formField.type,
								dropdown_values_key: formField.dropdown_values_key,
								config: formField.config,
								validations: formField.validations,
							});
						}

						// for composite case will list the fields in same composite
						if (
							(formField.type === COMPOSITE && mainParentComposite?._id === formField._id) ||
							!mainParentComposite
						) {
							formField.children?.forEach((compositeField: DynamicInput) => {
								if (compositeField.key !== field.key) {
									fieldsList.push({
										_id: compositeField._id,
										label: compositeField.label,
										option: compositeField.label,
										options: compositeField.options,
										type: compositeField.validations?.isFloat
											? 'number'
											: compositeField.validations?.isEmail
											? 'email'
											: compositeField.type,
										dropdown_values_key: compositeField.dropdown_values_key,
										config: compositeField.config,
										validations: compositeField.validations,
									});
								}
							});
						}
					}
				});
			});
		});

		inputConfigModalReference.componentInstance.availableInputTypes = Object.values(INPUT_BUILDER_TYPES).map(
			(inputType: string) => {
				return inputType;
			},
		);
		const isHiddenInput = field.config?.is_hidden_for_dependency ?? false;
		inputConfigModalReference.componentInstance.showPrefix = true;
		inputConfigModalReference.componentInstance.showNumberOfCharacters = true;

		// hide fields in composite edit in reg form
		if (subFieldIndex > -1 || isHiddenInput) {
			inputConfigModalReference.componentInstance.hideMainFields = true;
		}
		inputConfigModalReference.componentInstance.formFields = fieldsList;
		inputConfigModalReference.componentInstance.renderCountryWithCity = true;
		inputConfigModalReference.componentInstance.showDependency = true;
		inputConfigModalReference.componentInstance.disableOnEdit = true;
		inputConfigModalReference.componentInstance.showWithComment = false;
		inputConfigModalReference.componentInstance.showWithBar = !isHiddenInput;
		inputConfigModalReference.componentInstance.showHint = !isHiddenInput;
		inputConfigModalReference.componentInstance.inputData = objectDeepCopy(field);
		inputConfigModalReference.componentInstance.showValidations = !isHiddenInput;
		inputConfigModalReference.componentInstance.showVisibilityConfiguration = !isHiddenInput;
		inputConfigModalReference.componentInstance.showFilterConfig = this.inputBuilderService.canAddCustomValues({
			inputKey: field.key,
		});

		inputConfigModalReference.result.then(
			(data: DynamicInput) => {
				// format dependency dates
				data.value?.dependency?.forEach((dependency: Dependency) => {
					if (dependency.affecting_field_value) {
						dependency.affecting_field_value = yearMonthDay(dependency.affecting_field_value);
					}
					if (dependency.affected_field_value) {
						dependency.affected_field_value = yearMonthDay(dependency.affected_field_value);
					}
				});

				const updatedField = {
					_id:
						subFieldIndex === -1
							? this.formStepSections[sectionIndex].fields[fieldIndex]._id
							: this.formStepSections[sectionIndex].fields[fieldIndex].children?.[subFieldIndex]._id,
					pre_defined:
						subFieldIndex === -1
							? this.formStepSections[sectionIndex].fields[fieldIndex].pre_defined
							: this.formStepSections[sectionIndex].fields[fieldIndex].children?.[subFieldIndex]
									.pre_defined,
					...data.value,
				};
				// update field in composite
				if (subFieldIndex > -1 && this.formStepSections[sectionIndex].fields[fieldIndex].children) {
					this.formStepSections[sectionIndex].fields[fieldIndex].children?.splice(
						subFieldIndex,
						1,
						updatedField,
					);
				}
				// update field outside composite
				else {
					if (!updatedField.children) {
						updatedField.children = [];
					}
					this.formStepSections[sectionIndex].fields[fieldIndex] = updatedField;
				}
			},
			() => {},
		);
	}

	deleteField(sectionIndex: number, fieldIndex: number, subFieldIndex: number = -1): void {
		// prevent delete country when have city
		if (this.formStepSections[sectionIndex].fields[fieldIndex].dropdown_values_key === DROPDOWN_VALUES.COUNTRIES) {
			let hasCityOrUniversity = false;
			hasCityOrUniversity = this.formStepSections[sectionIndex].fields.some((field: DynamicInput) => {
				return (
					field.dropdown_values_key === DROPDOWN_VALUES.CITIES ||
					field.dropdown_values_key === DROPDOWN_VALUES.UNIVERSITIES
				);
			});

			if (hasCityOrUniversity) {
				this.showAlertModal('settings.form_builder.cant_delete_country_when_have_city_university');
				return;
			}
		}

		const deleteModalReference = this.modalService.open(ModalComponent, { centered: true });
		deleteModalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_you_want_to_delete_this_field',
		);
		deleteModalReference.result.then(
			() => {
				// delete field in composite
				if (subFieldIndex > -1) {
					this.formStepSections[sectionIndex].fields[fieldIndex].children?.splice(subFieldIndex, 1);
				}
				// delete single field in section directly
				else {
					this.sectionFieldsArray(sectionIndex).removeAt(fieldIndex);
					this.formStepSections[sectionIndex].fields.splice(fieldIndex, 1);
				}

				this.sectionUpdated.emit({ section: this.formStepSections[sectionIndex], sectionIndex });
			},
			() => {},
		);
	}

	showAlertModal(text: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.type = 'alert';
		modal.componentInstance.body = this.translateService.instant(text);
	}

	multipleButtonUpdated(
		$event: { event: { control: FormControl; input: Checkbox; targetValue: string }; input: DynamicInput },
		sectionIndex: number,
		fieldIndex: number,
	): void {
		// update multiple value and reflect it to main steps data
		this.formStepSections[sectionIndex].fields[fieldIndex].multiple = $event.event.control.value;
		this.sectionUpdated.emit({ section: this.formStepSections[sectionIndex], sectionIndex });
	}
}
