import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Stage } from '@shared/models/stages.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { WeightedFormService } from './weighted-form.service';

@Component({
	selector: 'hyr-weighted-form',
	templateUrl: './weighted-form.component.html',
	styleUrls: ['./weighted-form.component.scss'],
})
export class WeightedFormComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() stageDetails: Stage | null = null;

	weightedFormSchemas: { weight: DynamicInput; translations: { AR: DynamicInput; EN: DynamicInput } }[] = [];
	numberOfWeightedFormFields!: Counter;

	constructor(private weightedFormService: WeightedFormService, private ref: ChangeDetectorRef) {}

	ngOnInit(): void {
		this.initializeForm();
		this.loadWeightedFormFields();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.stageDetails?.currentValue?.weighted_form_fields?.length) {
			this.weightedFormSchemas = this.weightedFormService.patchWeightedFormFields({
				formGroup: this.formGroup,
				weightedFieldsData: changes.stageDetails.currentValue.weighted_form_fields,
			});
			this.ref.detectChanges();
		}
	}

	initializeForm(): void {
		this.numberOfWeightedFormFields = this.weightedFormService.initializeNumberOfWeightedFormFields();
		this.weightedFormService.initializeFormControls({
			formGroup: this.formGroup,
			numberOfWeightedFormFields: this.numberOfWeightedFormFields,
		});
	}

	loadWeightedFormFields() {
		if (this.stageDetails?.weighted_form_fields?.length) {
			this.weightedFormSchemas = this.weightedFormService.patchWeightedFormFields({
				formGroup: this.formGroup,
				weightedFieldsData: this.stageDetails.weighted_form_fields,
			});
			this.numberOfWeightedFormFields.value = this.weightedFormFields.length;
		}
	}

	get weightedFormFields(): FormArray {
		return this.formGroup.get('weightedFormFields') as FormArray;
	}

	addWeightedFormFields(): void {
		this.weightedFormSchemas.push({
			weight: this.weightedFormService.initializeWeightField(),
			translations: {
				EN: this.weightedFormService.initializeNameField({
					key: 'nameInEnglish',
					label: 'settings.stages_builder.name_in_english',
				}),
				AR: this.weightedFormService.initializeNameField({
					key: 'nameInArabic',
					label: 'settings.stages_builder.name_in_arabic',
				}),
			},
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
		this.ref.detectChanges();
	}

	removeLastWeightedFormField(): void {
		const weightedFormFieldsLength = this.weightedFormFields?.length;
		if (!weightedFormFieldsLength) {
			return;
		}
		this.weightedFormSchemas.pop();
		this.weightedFormFields.removeAt(weightedFormFieldsLength - 1);
		this.formGroup.get('numberOfWeightedFormFields')?.patchValue(weightedFormFieldsLength);
	}

	levelGroup(index: number): FormGroup {
		return this.weightedFormFields.controls[index] as FormGroup;
	}
}
