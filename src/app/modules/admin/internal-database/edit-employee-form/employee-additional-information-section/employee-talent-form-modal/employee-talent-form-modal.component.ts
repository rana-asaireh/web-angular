import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SelectedTalent } from '@shared/models/internal-database.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-employee-talent-form-modal',
	templateUrl: './employee-talent-form-modal.component.html',
	styleUrls: ['./employee-talent-form-modal.component.scss'],
})
export class EmployeeTalentFormModalComponent implements OnInit, AfterViewInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedItemForEdit: SelectedTalent | undefined;
	@Input() indexOfItemForEdit!: number;
	selectedKeyTalentName!: string;
	selectedPerformanceResultName!: string;
	talentFormGroup: FormGroup = new FormGroup({});
	public tableCollapsed = false;
	formEmpty = false;

	keyTalent: DynamicInput | undefined;
	keyTalentRemark: DynamicInput | undefined;
	performanceResult: DynamicInput | undefined;
	performanceResultRemark: DynamicInput | undefined;
	year: DynamicInput | undefined;

	modalSchema: ModalWrapper = {
		title: 'internal_database.key_talents',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
		scrollable: false,
	};

	constructor(public modal: NgbActiveModal) {
		this.initializeInputs();
	}

	ngAfterViewInit(): void {
		if (this.isEditMode && this.selectedItemForEdit) {
			this.talentFormGroup.patchValue({
				key_talent: this.selectedItemForEdit?.keyTalent?._id,
				key_talent_remark: this.selectedItemForEdit?.keyTalentRemark,
				performance_result: this.selectedItemForEdit?.performanceResult?._id,
				performance_result_remark: this.selectedItemForEdit?.performanceResultRemark,
				year: this.selectedItemForEdit?.year,
			});
			this.selectedKeyTalentName = this.selectedItemForEdit?.keyTalent?.name || '';
			this.selectedPerformanceResultName = this.selectedItemForEdit?.performanceResult?.name || '';
		}
	}

	ngOnInit(): void {
		this.form.addControl('talentFormGroup', this.talentFormGroup);
	}

	initializeInputs(): void {
		this.keyTalent = {
			key: 'key_talent',
			placeholder: '',
			label: 'internal_database.key_talent',
			type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
			dropdown_values_key: DROPDOWN_VALUES.KEY_TALENT,
			dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
			validations: {
				exists: false,
			},
			options: [],
		};
		this.keyTalentRemark = {
			key: 'key_talent_remark',
			placeholder: '',
			label: 'internal_database.remark',
			type: INPUT_BUILDER_TYPES.FREE_TEXT,
			validations: {
				exists: false,
			},
		};
		this.performanceResult = {
			key: 'performance_result',
			placeholder: '',
			label: 'internal_database.performance_result',
			type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
			dropdown_values_key: DROPDOWN_VALUES.PERFORMANCE_RESULT,
			dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
			validations: {
				exists: false,
			},
			options: [],
		};
		this.performanceResultRemark = {
			key: 'performance_result_remark',
			placeholder: '',
			label: 'internal_database.remark',
			type: INPUT_BUILDER_TYPES.FREE_TEXT,
			validations: {
				exists: false,
			},
		};
		this.year = {
			key: 'year',
			label: 'internal_database.year',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				isFloat: true,
				min: 1970,
				max: new Date().getFullYear(),
			},
		};
	}

	isFormEmpty(): boolean {
		const formValue = this.talentFormGroup.value;
		return Object.values(formValue).every(value => !value);
	}

	keyTalentChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.selectedKeyTalentName =
			event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	performanceResultChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.selectedPerformanceResultName =
			event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	resetTalentForm(): void {
		this.selectedKeyTalentName = '';
		this.selectedPerformanceResultName = '';
		this.selectedItemForEdit = undefined;
		this.talentFormGroup.reset();
	}

	onAddItem(): void {
		this.formEmpty = this.isFormEmpty();
		if (this.formEmpty || !this.talentFormGroup.valid) {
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
		if (this.formEmpty || !this.talentFormGroup.valid) {
			return;
		}
		this.modal.close({
			editMode: this.isEditMode,
			indexOfItemForEdit: this.indexOfItemForEdit,
			data: this.getItemDetails(),
		});
		this.resetTalentForm();
	}

	getItemDetails(): SelectedTalent {
		return {
			keyTalent: { _id: this.talentFormGroup.value.key_talent, name: this.selectedKeyTalentName },
			keyTalentRemark: this.talentFormGroup.value.key_talent_remark,
			performanceResult: {
				_id: this.talentFormGroup.value.performance_result,
				name: this.selectedPerformanceResultName,
			},
			performanceResultRemark: this.talentFormGroup.value.performance_result_remark,
			year: this.talentFormGroup.value.year,
		};
	}
}
