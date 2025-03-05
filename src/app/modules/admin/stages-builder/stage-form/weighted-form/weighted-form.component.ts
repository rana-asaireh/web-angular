import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { CriteriaField, Stage, WeightedFormAutoCalculatedFields } from '@shared/models/stages.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { WeightedFormService } from './weighted-form.service';
import { FIELD_INDEX_DECIMAL_FORMAT } from '@shared/constants/general';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_DEPENDENCY_ACTIONS } from '@shared/constants/inputs';
import { ListService } from '@modules/admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-weighted-form',
	templateUrl: './weighted-form.component.html',
	styleUrls: ['./weighted-form.component.scss'],
})
export class WeightedFormComponent implements OnInit, OnDestroy {
	@Input() formGroup!: FormGroup;
	@Input() stageDetails: Stage | null = null;
	@Input() criteriaFields: CriteriaField[][] = [];
	@Output() criteriaFieldsUpdated = new EventEmitter();
	educationLevelsOptions?: Option[];
	weightedFormAutoCalculatedFields: WeightedFormAutoCalculatedFields[] = [];

	numberOfWeightedFormFields!: Counter;
	FIELD_INDEX_DECIMAL_FORMAT = FIELD_INDEX_DECIMAL_FORMAT;

	constructor(
		public weightedFormService: WeightedFormService,
		private talentAcquisitionService: TalentAcquisitionService,
		private listService: ListService,
	) {}

	get weightedFormFields(): FormArray {
		return this.formGroup.get('weightedFormFields') as FormArray;
	}

	ngOnInit(): void {
		this.loadWeightedFormCriterias();
		this.loadEducationLevels();
	}

	initializeWeightedForm({ numberOfWeightedFields }: { numberOfWeightedFields: number }): void {
		this.numberOfWeightedFormFields = this.weightedFormService.initializeNumberOfWeightedFormFields({
			numberOfWeightedFields,
		});
		this.weightedFormService.initializeWeightedFormControls({
			formGroup: this.formGroup,
			numberOfWeightedFormFields: this.numberOfWeightedFormFields,
		});
	}

	generateWeightedFormFields() {
		this.weightedFormService.generateFormGroupWithWeightedFields({
			formGroup: this.formGroup,
			weightedFieldsData: this.stageDetails?.weighted_form_fields || [],
			controlName: 'weightedFormFields',
		});
	}

	addWeightedFormFields(): void {
		this.weightedFormService.addWeightedFormField({
			formGroup: this.formGroup,
			keys: ['weight', 'nameInEnglish', 'nameInArabic', 'auto_calculated'],
			item: { auto_calculated: false },
			controlName: 'weightedFormFields',
		});
	}

	removeLastWeightedFormField(): void {
		const weightedFormFieldsLength = this.weightedFormFields?.length;
		if (!weightedFormFieldsLength) {
			return;
		}
		const neWweightedFormFieldsLength = weightedFormFieldsLength - 1;
		this.weightedFormFields.removeAt(neWweightedFormFieldsLength);
	}

	levelGroup({ index }: { index: number }): FormGroup {
		return this.weightedFormFields.controls[index] as FormGroup;
	}

	removeWeightedFormItem({ index }: { index: number }): void {
		this.weightedFormService.removeWeightedFormItem().subscribe(({ submitted }) => {
			if (submitted) {
				this.weightedFormFields.removeAt(index);
				this.formGroup.get('numberOfWeightedFormFields')?.setValue(this.weightedFormFields.length);
			}
		});
	}

	weightedAutoCalculatedFormFieldChanged({ index }: { index: number }): void {
		this.criteriaFields[index] = [];
		this.criteriaFieldsUpdated.emit(this.criteriaFields);
	}

	loadWeightedFormCriterias(): void {
		this.talentAcquisitionService.getWeightedFormCriterias().subscribe(translatedOptionsList => {
			this.weightedFormAutoCalculatedFields = translatedOptionsList;
			const criteriaField = this.weightedFormService.inputsSchema.find(field => field.key === 'criteria_id');
			if (criteriaField) {
				criteriaField.options = translatedOptionsList.map(({ _id, name }) => ({
					_id,
					option: name,
				}));
			}
			const numberOfWeightedFields = this.stageDetails?.weighted_form_fields?.length || 0;
			this.initializeWeightedForm({ numberOfWeightedFields });
			if (numberOfWeightedFields > 0) {
				this.generateWeightedFormFields();
			}
		});
	}

	getFilteredInputs({ inputField, fieldData }: { inputField: DynamicInput; fieldData: AbstractControl }): boolean {
		const schemaConfig = inputField?.schemaConfig;
		const fieldVisibilityKey = schemaConfig?.fieldVisibilityDependsOn;
		if (!fieldVisibilityKey) {
			return true;
		}
		const isAutoCalculated = fieldData.get(fieldVisibilityKey)?.value;
		return (
			(isAutoCalculated && schemaConfig?.action === INPUT_DEPENDENCY_ACTIONS.SHOW) ||
			(!isAutoCalculated && schemaConfig?.action === INPUT_DEPENDENCY_ACTIONS.HIDE)
		);
	}

	openCalculatedWeightedFormModal({ index, selectedDropdown }: { index: number; selectedDropdown: string }): void {
		this.weightedFormService
			.openConfigurationModal({
				educationLevelsOptions: this.educationLevelsOptions || [],
				weightedFormAutoCalculatedFields: this.weightedFormAutoCalculatedFields,
				selectedDropdown,
				index,
				criteriaFields: this.criteriaFields,
			})
			.subscribe(({ criteriaFields }) => {
				this.criteriaFields = criteriaFields;
				this.criteriaFieldsUpdated.emit(criteriaFields);
			});
	}

	loadEducationLevels(): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ limit: 1000 },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(educationLevels => {
				this.educationLevelsOptions = this.listService.getListAsOptions({ items: educationLevels });
			});
	}

	canShowWarningMessage({ formControl, index }: { formControl: AbstractControl; index: number }): boolean {
		return this.weightedFormService.canShowWarningMessage({
			formControl,
			criteriaFields: this.criteriaFields[index],
		});
	}

	autoCalculatedCheckboxChanged({ checked, index }: { checked: boolean; index: number }): void {
		if (checked) {
			return;
		}
		this.criteriaFields[index] = [];
		this.criteriaFieldsUpdated.emit(this.criteriaFields);
	}

	canShowConfiguration({ formControl }: { formControl: AbstractControl }): boolean {
		return this.weightedFormService.canShowConfiguration({
			formControl,
			weightedFormAutoCalculatedFields: this.weightedFormAutoCalculatedFields,
		});
	}

	ngOnDestroy(): void {
		this.formGroup?.removeControl('weightedFormFields');
	}
}
