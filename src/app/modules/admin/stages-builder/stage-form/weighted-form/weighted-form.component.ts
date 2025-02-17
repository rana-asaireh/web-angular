import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Stage } from '@shared/models/stages.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { WeightedFormService } from './weighted-form.service';
import { FIELD_INDEX_DECIMAL_FORMAT } from '@shared/constants/general';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-weighted-form',
	templateUrl: './weighted-form.component.html',
	styleUrls: ['./weighted-form.component.scss'],
})
export class WeightedFormComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() stageDetails: Stage | null = null;
	weightedFormFieldsData: {
		fieldIndex: number;
		levelGroup: FormGroup;
		inputFields: { label: string; inputConfig: DynamicInput }[];
	}[] = [];
	weightedFormSchemas: { weight: DynamicInput; translations: { AR: DynamicInput; EN: DynamicInput } }[] = [];
	numberOfWeightedFormFields!: Counter;
	FIELD_INDEX_DECIMAL_FORMAT = FIELD_INDEX_DECIMAL_FORMAT;

	constructor(
		private weightedFormService: WeightedFormService,
		private modalService: NgbModal,
		private ref: ChangeDetectorRef,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	get weightedFormFields(): FormArray {
		return this.formGroup.get('weightedFormFields') as FormArray;
	}

	ngOnInit(): void {
		this.initializeWeightedForm();
		if (this.stageDetails) {
			this.loadWeightedFormFields(this.stageDetails);
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		const weightedFields = changes.stageDetails?.currentValue?.weighted_form_fields ?? [];
		if (weightedFields.length > 0) {
			this.weightedFormSchemas = this.weightedFormService.patchWeightedFormFields({
				formGroup: this.formGroup,
				weightedFieldsData: weightedFields,
			});
			this.updateWeightedFormFieldsData();
			this.ref?.detectChanges();
		}
	}

	initializeWeightedForm(): void {
		this.numberOfWeightedFormFields = this.weightedFormService.initializeNumberOfWeightedFormFields();
		this.weightedFormService.initializeWeightedFormControls({
			formGroup: this.formGroup,
			numberOfWeightedFormFields: this.numberOfWeightedFormFields,
		});
	}

	loadWeightedFormFields(stageDetails: Stage) {
		const weightedFormFields = stageDetails?.weighted_form_fields ?? [];
		if (weightedFormFields.length > 0) {
			this.weightedFormSchemas = this.weightedFormService.patchWeightedFormFields({
				formGroup: this.formGroup,
				weightedFieldsData: weightedFormFields,
			});
			this.updateWeightedFormFieldsData();
			this.numberOfWeightedFormFields.value = this.weightedFormFields.length;
		}
	}

	addWeightedFormFields(): void {
		this.weightedFormSchemas.push({
			weight: this.weightedFormService.initializeWeightedField(),
			translations: this.weightedFormService.getWeightedFormFieldsTranslations(),
		});

		this.weightedFormService.addWeightedFormField({
			formGroup: this.formGroup,
			weight: '',
			nameInEnglish: '',
			nameInArabic: '',
		});
		const weightedFormFieldsLength = this.weightedFormFields?.length;
		this.numberOfWeightedFormFields.value = weightedFormFieldsLength;
		this.formGroup.get('numberOfWeightedFormFields')?.patchValue(weightedFormFieldsLength);
		this.updateWeightedFormFieldsData();
		this.ref?.detectChanges();
	}

	removeLastWeightedFormField(): void {
		const weightedFormFieldsLength = this.weightedFormFields?.length;
		if (!weightedFormFieldsLength) {
			return;
		}
		this.weightedFormSchemas.pop();
		this.weightedFormFields.removeAt(weightedFormFieldsLength - 1);
		this.formGroup.get('numberOfWeightedFormFields')?.patchValue(weightedFormFieldsLength);
		this.updateWeightedFormFieldsData();
		this.ref?.detectChanges();
	}

	levelGroup({ index }: { index: number }): FormGroup {
		return this.weightedFormFields.controls[index] as FormGroup;
	}

	updateWeightedFormFieldsData() {
		this.weightedFormFieldsData = this.weightedFormSchemas.map((schema, index) => ({
			fieldIndex: index + 1,
			levelGroup: this.levelGroup({ index }),
			inputFields: [
				...Object.entries(schema.translations).map(([key, value]) => ({
					label: key,
					inputConfig: value,
				})),
				{ label: 'weight', inputConfig: schema.weight },
			],
		}));
	}

	removeWeightedFormItem(index: number): void {
		if (!this.isValidWeightedFormIndex({ index })) {
			return;
		}

		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.stages_builder.are_you_sure_you_want_to_delete',
		);
		modal.componentInstance.header = this.translateService.instant('others.delete');

		modal.result
			.then(() => {
				this.weightedFormSchemas.splice(index, 1);
				this.weightedFormFields.removeAt(index);
				this.updateWeightedFormFieldsData();
				this.ref?.detectChanges();
				this.toastService.showToastMessage({
					message: this.translateService.instant('settings.stages_builder.deleted_successfully'),
					isWarning: false,
				});
			})
			.catch(() => {})
			.finally();
	}

	isValidWeightedFormIndex({ index }: { index: number }): boolean {
		return index >= 0 && index < this.weightedFormSchemas.length;
	}
}
