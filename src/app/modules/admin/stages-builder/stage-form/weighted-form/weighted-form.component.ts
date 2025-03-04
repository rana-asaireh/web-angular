import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { Stage } from '@shared/models/stages.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { WeightedFormService } from './weighted-form.service';
import { FIELD_INDEX_DECIMAL_FORMAT } from '@shared/constants/general';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { map } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { WeightedStageCriteriaFieldsModalComponent } from '@modules/v2/weighted-stage-form/components/weighted-stage-criteria-fields-modal/weighted-stage-criteria-fields-modal.component';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_DEPENDENCY_ACTIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-weighted-form',
	templateUrl: './weighted-form.component.html',
	styleUrls: ['./weighted-form.component.scss'],
})
export class WeightedFormComponent implements OnInit {
	@Input() formGroup!: FormGroup;
	@Input() stageDetails: Stage | null = null;
	numberOfWeightedFormFields!: Counter;
	FIELD_INDEX_DECIMAL_FORMAT = FIELD_INDEX_DECIMAL_FORMAT;

	constructor(
		public weightedFormService: WeightedFormService,
		private talentAcquisitionService: TalentAcquisitionService,
		private modalService: NgbModal,
	) {}

	get weightedFormFields(): FormArray {
		return this.formGroup.get('weightedFormFields') as FormArray;
	}

	ngOnInit(): void {
		this.loadWeightedFormCriterias();
	}

	initializeWeightedForm({ numberOfweightedFields }: { numberOfweightedFields: number }): void {
		this.numberOfWeightedFormFields = this.weightedFormService.initializeNumberOfWeightedFormFields({
			numberOfweightedFields,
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

	removeWeightedFormItem(index: number): void {
		this.weightedFormService.removeWeightedFormItem().subscribe(({ submitted }) => {
			if (submitted) {
				this.weightedFormFields.removeAt(index);
				this.formGroup.get('numberOfWeightedFormFields')?.setValue(this.weightedFormFields.length);
			}
		});
	}

	applyWeightedFormFieldsTranslation(
		event: { event: { id: { AR: string; EN: string } } },
		formField: AbstractControl,
	): void {
		formField.get('nameInArabic')?.setValue(event.event.id.AR);
		formField.get('nameInEnglish')?.setValue(event.event.id.EN);
	}

	loadWeightedFormCriterias(): void {
		this.talentAcquisitionService
			.getWeightedFormCriterias()
			.pipe(
				map(data => {
					return data
						.filter(({ _id }) => _id !== undefined)
						.map(({ _id, name, translations }) => ({
							_id,
							name,
							translatedOptions: {
								EN: translations?.EN?.name || '',
								AR: translations?.AR?.name || '',
							},
						}));
				}),
			)
			.subscribe(translatedOptionsList => {
				const translatedFields: { key: string; lang: 'EN' }[] = [{ key: 'nameInEnglishList', lang: 'EN' }];

				translatedFields.forEach(({ key, lang }) => {
					const field = this.weightedFormService.inputsSchema.find(f => f.key === key);
					if (field) {
						field.options = translatedOptionsList.map(({ _id, translatedOptions }) => ({
							_id: _id || '',
							key: _id || '',
							label: translatedOptions[lang],
							option: translatedOptions[lang],
							name: translatedOptions[lang],
						}));
					}
				});

				const numberOfweightedFields = this.stageDetails?.weighted_form_fields?.length ?? 0;
				this.initializeWeightedForm({ numberOfweightedFields });
				if (numberOfweightedFields) {
					this.generateWeightedFormFields();
				}
			});
	}

	getFilteredInputs({ inputField, fieldData }: { inputField: DynamicInput; fieldData: AbstractControl }): boolean {
		const fieldVisibiltyKey = inputField?.schemaConfig?.fieldVisibiltyDependsOn;
		if (!fieldVisibiltyKey) {
			return true;
		}
		const isAutoCalculated = fieldData.get(fieldVisibiltyKey)?.value;
		return (
			(isAutoCalculated && inputField?.schemaConfig?.action === INPUT_DEPENDENCY_ACTIONS.SHOW) ||
			(!isAutoCalculated && inputField?.schemaConfig?.action === INPUT_DEPENDENCY_ACTIONS.HIDE)
		);
	}

	openCalculatedWeightedFormModal(): void {
		this.modalService.open(WeightedStageCriteriaFieldsModalComponent, { size: 'lg' });
	}
}
