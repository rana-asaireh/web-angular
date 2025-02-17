import { Injectable } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NUMBERS_REGEX } from '@shared/constants/general';
import { WeightedFormField } from '@shared/models/stages.model';

@Injectable({
	providedIn: 'root',
})
export class WeightedFormService {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	initializeNumberOfWeightedFormFields(): Counter {
		return new Counter({
			key: 'numberOfWeightedFormFields',
			label: 'settings.stages_builder.number_of_fields',
			value: 0,
			validation: {
				required: true,
			},
			config: {
				isDisabled: true,
			},
		});
	}

	initializeWeightedField(): DynamicInput {
		return {
			key: 'weight',
			label: 'settings.stages_builder.weight',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				isFloat: true,
				pattern: NUMBERS_REGEX,
				min: 0,
				max: 100,
			},
		};
	}

	initializeWeightedNameField({ key, label }: { key: string; label: string }): DynamicInput {
		return {
			key,
			label,
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		};
	}

	initializeWeightedFormControls({
		formGroup,
		numberOfWeightedFormFields,
	}: {
		formGroup: FormGroup;
		numberOfWeightedFormFields: Counter;
	}): void {
		formGroup.addControl(
			'numberOfWeightedFormFields',
			this.inputsGenerator.generateFormControl(numberOfWeightedFormFields),
		);
		formGroup.addControl('weightedFormFields', new FormArray([]));
	}

	addWeightedFormField({
		formGroup,
		weight,
		nameInEnglish,
		nameInArabic,
	}: {
		formGroup: FormGroup;
		weight: string;
		nameInEnglish: string;
		nameInArabic: string;
	}): void {
		const weightedFormFields = formGroup.get('weightedFormFields') as FormArray;
		const newFieldGroup = new FormGroup({
			weight: new FormControl(weight, Validators.required),
			nameInEnglish: new FormControl(nameInEnglish, Validators.required),
			nameInArabic: new FormControl(nameInArabic, Validators.required),
		});

		weightedFormFields.push(newFieldGroup);
		formGroup.get('numberOfWeightedFormFields')?.patchValue(weightedFormFields.length);
	}

	patchWeightedFormFields({
		formGroup,
		weightedFieldsData,
	}: {
		formGroup: FormGroup;
		weightedFieldsData: WeightedFormField[];
	}): { weight: DynamicInput; translations: { AR: DynamicInput; EN: DynamicInput } }[] {
		if (!weightedFieldsData?.length) {
			return [];
		}
		this.updateFormGroupWithWeightedFields(formGroup, weightedFieldsData);
		return this.generateWeightedFieldSchemas(weightedFieldsData);
	}

	updateFormGroupWithWeightedFields(formGroup: FormGroup, weightedFieldsData: WeightedFormField[]): void {
		let weightedFormFields = formGroup.get('weightedFormFields') as FormArray;
		if (!weightedFormFields) {
			weightedFormFields = new FormArray([]);
			formGroup.setControl('weightedFormFields', weightedFormFields);
		} else {
			weightedFormFields.clear();
		}
		weightedFieldsData.forEach(field => {
			weightedFormFields.push(
				new FormGroup({
					weight: new FormControl(field.weight ?? 0),
					nameInEnglish: new FormControl(field.translations?.EN?.name ?? ''),
					nameInArabic: new FormControl(field.translations?.AR?.name ?? ''),
				}),
			);
		});
		formGroup.get('numberOfWeightedFormFields')?.patchValue(weightedFormFields.length);
	}

	generateWeightedFieldSchemas(
		weightedFieldsData: WeightedFormField[],
	): { weight: DynamicInput; translations: { AR: DynamicInput; EN: DynamicInput } }[] {
		return weightedFieldsData.map(() => ({
			weight: this.initializeWeightedField(),
			translations: this.getWeightedFormFieldsTranslations(),
		}));
	}

	getWeightedFormFieldsTranslations() {
		return {
			EN: this.initializeWeightedNameField({
				key: 'nameInEnglish',
				label: 'settings.stages_builder.name_in_english',
			}),
			AR: this.initializeWeightedNameField({
				key: 'nameInArabic',
				label: 'settings.stages_builder.name_in_arabic',
			}),
		};
	}
}
