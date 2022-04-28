import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SelectedTalent } from '@shared/models/internal-database.model';

@Component({
	selector: 'hyr-employee-talent-form-modal',
	templateUrl: './employee-talent-form-modal.component.html',
	styleUrls: ['./employee-talent-form-modal.component.scss'],
})
export class EmployeeTalentFormModalComponent implements OnInit, AfterViewInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedTalents: SelectedTalent[] = [];
	@Input() selectedTalentForEdit: SelectedTalent | undefined;
	lastSelectedKeyTalentName!: string;
	lastSelectedPerformanceResultName!: string;
	talentFormGroup: FormGroup = new FormGroup({});
	public tableCollapsed = false;
	formEmpty = false;

	keyTalent: DynamicInput = {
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
	keyTalentRemark: DynamicInput = {
		key: 'key_talent_remark',
		placeholder: '',
		label: 'internal_database.remark',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
	};
	performanceResult: DynamicInput = {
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
	performanceResultRemark: DynamicInput = {
		key: 'performance_result_remark',
		placeholder: '',
		label: 'internal_database.remark',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
	};
	year = new TextBox({
		key: 'year',
		label: 'internal_database.year',
		type: 'number',
		validation: {
			min: 1970,
			max: new Date().getFullYear(),
		},
	});

	constructor(public modal: NgbActiveModal, private inputGeneratorService: InputsGeneratorService) {
		this.initializeForm();
	}

	ngAfterViewInit(): void {
		if (this.isEditMode && this.selectedTalentForEdit) {
			this.keyTalent.answer = [this.selectedTalentForEdit?.keyTalent?._id + ''];
			this.performanceResult.answer = [this.selectedTalentForEdit?.performanceResult?._id + ''];
			this.talentFormGroup.patchValue({
				key_talent: this.selectedTalentForEdit?.keyTalent?._id,
				key_talent_remark: this.selectedTalentForEdit?.keyTalentRemark,
				performance_result: this.selectedTalentForEdit?.performanceResult?._id,
				performance_result_remark: this.selectedTalentForEdit?.performanceResultRemark,
				year: this.selectedTalentForEdit?.year,
			});
			this.lastSelectedKeyTalentName = this.selectedTalentForEdit?.keyTalent?.name || '';
			this.lastSelectedPerformanceResultName = this.selectedTalentForEdit?.performanceResult?.name || '';
		}
	}

	ngOnInit(): void {}

	initializeForm(): void {
		this.talentFormGroup.addControl(this.keyTalent.key, new FormControl(''));
		this.talentFormGroup.addControl(this.keyTalentRemark.key, new FormControl(''));
		this.talentFormGroup.addControl(this.performanceResult.key, new FormControl(''));
		this.talentFormGroup.addControl(this.performanceResultRemark.key, new FormControl(''));
		this.talentFormGroup.addControl(this.year.key, this.inputGeneratorService.generateFormControl(this.year));
		this.form.addControl('talentFormGroup', this.talentFormGroup);
	}

	isFormEmpty(): boolean {
		const formValue = this.talentFormGroup.value;
		return !!Object.values(formValue).reduce((total, value) => total && !value, true);
	}

	keyTalentChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.lastSelectedKeyTalentName =
			event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	performanceResultChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.lastSelectedPerformanceResultName =
			event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	resetTalentForm(): void {
		this.lastSelectedKeyTalentName = '';
		this.lastSelectedPerformanceResultName = '';
		this.selectedTalentForEdit = undefined;
		this.talentFormGroup.reset();
	}

	onAddItem(): void {
		this.formEmpty = this.isFormEmpty();
		if (this.formEmpty || !this.talentFormGroup.valid) {
			return;
		}
		this.selectedTalents.push({
			keyTalent: { _id: this.talentFormGroup.value.key_talent, name: this.lastSelectedKeyTalentName },
			keyTalentRemark: this.talentFormGroup.value.key_talent_remark,
			performanceResult: {
				_id: this.talentFormGroup.value.performance_result,
				name: this.lastSelectedPerformanceResultName,
			},
			performanceResultRemark: this.talentFormGroup.value.performance_result_remark,
			year: this.talentFormGroup.value.year,
		});
		this.resetTalentForm();
		this.modal.dismiss(false);
	}

	onUpdateSelectedItem(): void {
		this.formEmpty = this.isFormEmpty();
		if (this.formEmpty || !this.talentFormGroup.valid) {
			return;
		}
		if (this.selectedTalentForEdit) {
			this.selectedTalentForEdit.keyTalent._id = this.talentFormGroup.value.key_talent;
			this.selectedTalentForEdit.keyTalent.name = this.lastSelectedKeyTalentName;

			this.selectedTalentForEdit.keyTalentRemark = this.talentFormGroup.value.key_talent_remark;

			this.selectedTalentForEdit.performanceResult._id = this.talentFormGroup.value.performance_result;
			this.selectedTalentForEdit.performanceResult.name = this.lastSelectedPerformanceResultName;

			this.selectedTalentForEdit.performanceResultRemark = this.talentFormGroup.value.performance_result_remark;
			this.selectedTalentForEdit.year = this.talentFormGroup.value.year;

			this.resetTalentForm();
			this.modal.dismiss(false);
		}
	}
}
