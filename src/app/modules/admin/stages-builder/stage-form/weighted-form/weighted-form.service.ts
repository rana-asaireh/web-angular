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
	inputsSchema = [
		{
			key: 'weight',
			label: 'settings.stages_builder.weight',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				isFloat: true,
				pattern: NUMBERS_REGEX,
				min: 0,
				max: 100,
			},
		},
		{
			key: 'nameInEnglish',
			label: 'settings.stages_builder.name_in_english',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		},
		{
			key: 'nameInArabic',
			label: 'settings.stages_builder.name_in_arabic',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		},
	];

	constructor(private inputsGenerator: InputsGeneratorService) {}

	initializeNumberOfWeightedFormFields({ numberOfweightedFields }: { numberOfweightedFields: number }): Counter {
		return new Counter({
			key: 'numberOfWeightedFormFields',
			label: 'settings.stages_builder.number_of_fields',
			value: numberOfweightedFields,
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
		weight?: number;
		nameInEnglish?: string;
		nameInArabic?: string;
	}): void {
		const weightedFormFields = formGroup.get('weightedFormFields') as FormArray;
		const newFieldGroup = new FormGroup({
			weight: new FormControl(weight, Validators.required),
			nameInEnglish: new FormControl(nameInEnglish, Validators.required),
			nameInArabic: new FormControl(nameInArabic, Validators.required),
		});
		weightedFormFields.push(newFieldGroup);
	}

	generateFormGroupWithWeightedFields({
		formGroup,
		weightedFieldsData,
	}: {
		formGroup: FormGroup;
		weightedFieldsData: WeightedFormField[];
	}): void {
		weightedFieldsData.forEach(({ weight, translations }) => {
			this.addWeightedFormField({
				formGroup,
				weight,
				nameInEnglish: translations?.EN?.name,
				nameInArabic: translations?.AR?.name,
			});
		});
	}
}
