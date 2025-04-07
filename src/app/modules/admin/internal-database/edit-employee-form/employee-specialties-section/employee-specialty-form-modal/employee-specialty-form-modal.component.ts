import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SelectedSpecialtyItem } from '@shared/models/internal-database.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-employee-specialty-form-modal',
	templateUrl: './employee-specialty-form-modal.component.html',
	styleUrls: ['./employee-specialty-form-modal.component.scss'],
})
export class EmployeeSpecialtyFormModalComponent implements OnInit, AfterViewInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedItemForEdit: SelectedSpecialtyItem | undefined;
	@Input() indexOfItemForEdit!: number;
	specialtyName!: string;
	specialtyTypeName!: string;
	specialtyLevelName!: string;
	specialtyFormGroup: FormGroup = new FormGroup({});
	public tableCollapsed = false;
	formEmpty = false;
	specialty: DynamicInput | undefined;
	specialtyType: DynamicInput | undefined;
	specialtyLevel: DynamicInput | undefined;
	modalSchema: ModalWrapper = {
		title: 'internal_database.specialties',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
		scrollable: false,
	};

	constructor(public modal: NgbActiveModal) {
		this.initializeInputs();
	}

	ngAfterViewInit(): void {
		if (this.isEditMode && this.selectedItemForEdit) {
			this.specialtyFormGroup.patchValue({
				specialty: this.selectedItemForEdit?.specialty?._id,
				specialty_type: this.selectedItemForEdit?.specialty_type?._id,
				specialty_level: this.selectedItemForEdit?.specialty_level?._id,
			});
			this.specialtyName = this.selectedItemForEdit?.specialty?.name || '';
			this.specialtyTypeName = this.selectedItemForEdit?.specialty_type?.name || '';
			this.specialtyLevelName = this.selectedItemForEdit?.specialty_level?.name || '';
		}
	}

	ngOnInit(): void {
		this.form.addControl('specialtyFormGroup', this.specialtyFormGroup);
	}

	initializeInputs(): void {
		this.specialty = {
			key: 'specialty',
			placeholder: '',
			label: 'internal_database.specialty',
			type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
			dropdown_values_key: DROPDOWN_VALUES.SPECIALTY,
			dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
			validations: {
				exists: false,
			},
			options: [],
		};
		this.specialtyType = {
			key: 'specialty_type',
			placeholder: '',
			label: 'internal_database.specialty_type',
			type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
			dropdown_values_key: DROPDOWN_VALUES.SPECIALTY_TYPE,
			dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
			validations: {
				exists: false,
			},
			options: [],
		};
		this.specialtyLevel = {
			key: 'specialty_level',
			placeholder: '',
			label: 'internal_database.specialty_level',
			type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
			dropdown_values_key: DROPDOWN_VALUES.SPECIALTY_LEVEL,
			dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
			validations: {
				exists: false,
			},
			options: [],
		};
	}

	isFormEmpty(): boolean {
		const formValue = this.specialtyFormGroup.value;
		return Object.values(formValue).every(value => !value);
	}

	specialtyChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.specialtyName = event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	specialtyTypeChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.specialtyTypeName = event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	specialtyLevelChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.specialtyLevelName = event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	resetTalentForm(): void {
		this.specialtyName = '';
		this.specialtyTypeName = '';
		this.specialtyLevelName = '';
		this.selectedItemForEdit = undefined;
		this.specialtyFormGroup.reset();
	}

	onAddItem(): void {
		this.formEmpty = this.isFormEmpty();
		if (this.formEmpty || !this.specialtyFormGroup.valid) {
			return;
		}
		this.modal.close({
			editMode: this.isEditMode,
			data: this.getItemDetails(),
		});
		this.resetTalentForm();
	}

	onUpdateSelectedItem(): void {
		this.formEmpty = this.isFormEmpty();
		if (this.formEmpty || !this.specialtyFormGroup.valid) {
			return;
		}
		this.modal.close({
			editMode: this.isEditMode,
			indexOfItemForEdit: this.indexOfItemForEdit,
			data: this.getItemDetails(),
		});
		this.resetTalentForm();
	}

	getItemDetails(): SelectedSpecialtyItem {
		return {
			specialty: { _id: this.specialtyFormGroup.value.specialty, name: this.specialtyName },
			specialty_type: { _id: this.specialtyFormGroup.value.specialty_type, name: this.specialtyTypeName },
			specialty_level: { _id: this.specialtyFormGroup.value.specialty_level, name: this.specialtyLevelName },
		};
	}
}
