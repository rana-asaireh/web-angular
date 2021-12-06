import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { RegistrationFormSection } from '@shared/models/registration-form.model';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-form-builder-step-template',
	templateUrl: './form-builder-step-template.component.html',
	styleUrls: ['./form-builder-step-template.component.scss'],
})
export class FormBuilderStepTemplateComponent implements OnInit {
	@Input() formStepSections!: RegistrationFormSection[];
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

	sectionTitle: DynamicInput = {
		key: 'sectionTitle',
		label: '',
		placeholder: 'settings.form_builder.section_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			minLength: 2,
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
	constructor(public modalService: NgbModal, private translateService: TranslateService) {}

	sectionsArray(index: number): FormGroup {
		return this.formSectionArray.controls[index] as FormGroup;
	}

	sectionFieldsArray(sectionIndex: number): FormArray {
		return this.sectionsArray(sectionIndex).controls.fieldsGroup as FormArray;
	}

	fieldGroup(sectionIndex: number, fieldIndex: number): FormGroup {
		return this.sectionFieldsArray(sectionIndex).controls[fieldIndex] as FormGroup;
	}

	ngOnInit(): void {
		this.syncFieldData();
	}

	// TODO:: handle multiple value for select field
	// TODO:: check what will happen form multiple array values if deleted section or field
	// TODO:: update multiple array form on reorder and insert new composite or fields

	dropItemInTemplateSection($event: any): void {
		this.resetFieldFormGroupArray();
		this.itemDroppedInFormTemplateSection.emit($event);
		this.syncFieldData();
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
		console.log(this.formStepSections);
		this.formStepSections.forEach((section: RegistrationFormSection, sectionIndex: number) => {
			this.sectionsArray(sectionIndex).addControl('fieldsGroup', new FormArray([]));
			console.log(this.sectionsArray(sectionIndex));
			section.fields?.forEach((field: DynamicInput) => {
				this.sectionFieldsArray(sectionIndex).push(
					new FormGroup({ multiple: new FormControl(field.multiple) }),
				);
			});
		});
	}

	showInputConfigModal(field: DynamicInput, sectionIndex: number, fieldIndex: number): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});

		inputConfigModalReference.componentInstance.inputData = field;
		inputConfigModalReference.componentInstance.showValidations = true;
		inputConfigModalReference.result.then(
			(data: DynamicInput) => {
				console.log(data);
				console.log(this.formStepSections[sectionIndex].fields);
				console.log(this.formStepSections[sectionIndex].fields[fieldIndex]);
				this.formStepSections[sectionIndex].fields[fieldIndex] = data.value;
				console.log(this.formStepSections[sectionIndex].fields[fieldIndex]);
			},
			() => {},
		);
	}

	deleteField(sectionIndex: number, fieldIndex: number): void {
		// prevent delete country when have city
		if (this.formStepSections[sectionIndex].fields[fieldIndex].dropdown_values_key === DROPDOWN_VALUES.COUNTRIES) {
			let hasCity = false;
			hasCity = this.formStepSections[sectionIndex].fields.some((field: DynamicInput) => {
				return field.dropdown_values_key === DROPDOWN_VALUES.CITIES;
			});

			if (hasCity) {
				this.showAlertModal('settings.form_builder.cant_delete_country_when_have_city');
				return;
			}
		}

		const deleteModalReference = this.modalService.open(ModalComponent, { centered: true });
		deleteModalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_you_want_to_delete_this_field',
		);
		deleteModalReference.result.then(
			() => {
				this.formStepSections[sectionIndex].fields.splice(fieldIndex, 1);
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
