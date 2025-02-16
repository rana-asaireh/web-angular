import { Injectable } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { WeightedFormField } from '@shared/models/weighted-form-model';
import { numbersRegex } from '@shared/constants/general';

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

	initializeWeightField(): DynamicInput {
		return {
			key: 'weight',
			label: 'settings.stages_builder.weight',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				isFloat: true,
				pattern: numbersRegex,
				min: 0,
				max: 100,
			},
		};
	}

	initializeNameInEnglishField(): DynamicInput {
		return {
			key: 'nameInEnglish',
			label: 'settings.stages_builder.name_in_english',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		};
	}

	initializeNameInArabicField(): DynamicInput {
		return {
			key: 'nameInArabic',
			label: 'settings.stages_builder.name_in_arabic',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		};
	}

	initializeFormControls({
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
		let weightedFormFields = formGroup.get('weightedFormFields') as FormArray;

		if (!weightedFormFields) {
			weightedFormFields = new FormArray([]);
			formGroup.addControl('weightedFormFields', weightedFormFields);
		} else {
			weightedFormFields.clear();
		}

		const newSchemas: { weight: DynamicInput; translations: { AR: DynamicInput; EN: DynamicInput } }[] = [];

		weightedFieldsData.forEach(field => {
			const weightValue = field.weight ?? 0;
			const nameEnValue = field.translations?.EN?.name ?? '';
			const nameArValue = field.translations?.AR?.name ?? '';

			const newFieldGroup = new FormGroup({
				weight: new FormControl(weightValue),
				nameInEnglish: new FormControl(nameEnValue),
				nameInArabic: new FormControl(nameArValue),
			});

			weightedFormFields.push(newFieldGroup);
			newSchemas.push({
				weight: this.initializeWeightField(),
				translations: {
					EN: this.initializeNameInEnglishField(),
					AR: this.initializeNameInArabicField(),
				},
			});
		});
		const fieldCount = weightedFormFields.length;
		formGroup.get('numberOfWeightedFormFields')?.patchValue(fieldCount);
		return newSchemas;
	}
}
