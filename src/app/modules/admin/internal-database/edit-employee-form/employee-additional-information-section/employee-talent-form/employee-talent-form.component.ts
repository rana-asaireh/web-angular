import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SelectedTalent } from '@shared/models/internal-database.model';

@Component({
	selector: 'hyr-employee-talent-form',
	templateUrl: './employee-talent-form.component.html',
	styleUrls: ['./employee-talent-form.component.scss'],
})
export class EmployeeTalentFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedTalents: SelectedTalent[] = [];
	talentFormGroup: FormGroup = new FormGroup({});
	lastSelectedKeyTalentName = '';
	lastSelectedPerformanceResultName = '';
	selectedTalentForEdit: SelectedTalent | undefined;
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

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private inputGeneratorService: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		if (this.isEditMode) {
			this.initializeForm();
		}
	}

	initializeForm(): void {
		this.talentFormGroup.addControl(this.year.key, this.inputGeneratorService.generateFormControl(this.year));
		this.form.addControl('talentFormGroup', this.talentFormGroup);
	}

	addMore(): void {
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
	}

	isFormEmpty(): boolean {
		const formValue = this.talentFormGroup.value;
		return !!Object.values(formValue).reduce((total, value) => total && !value, true);
	}

	removeTalent(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_talent_confirmation');
		modal.result.then(
			() => {
				if (this.selectedTalentForEdit === this.selectedTalents[index]) {
					this.resetTalentForm();
				}
				this.selectedTalents.splice(index, 1);
			},
			() => {},
		);
	}

	onEditTalent(index: number): void {
		this.selectedTalentForEdit = this.selectedTalents[index];
		this.talentFormGroup.patchValue({
			key_talent: this.selectedTalents[index].keyTalent._id,
			key_talent_remark: this.selectedTalents[index].keyTalentRemark,
			performance_result: this.selectedTalents[index].performanceResult._id,
			performance_result_remark: this.selectedTalents[index].performanceResultRemark,
			year: this.selectedTalents[index].year,
		});
		this.lastSelectedKeyTalentName = this.selectedTalents[index].keyTalent.name || '';
		this.lastSelectedPerformanceResultName = this.selectedTalents[index].performanceResult.name || '';
	}

	keyTalentChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedKeyTalentName = event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	performanceResultChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedPerformanceResultName =
			event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	updateSelectedTalent(): void {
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
		}
	}

	resetTalentForm(): void {
		this.lastSelectedKeyTalentName = '';
		this.lastSelectedPerformanceResultName = '';
		this.selectedTalentForEdit = undefined;
		this.talentFormGroup.reset();
	}
}
