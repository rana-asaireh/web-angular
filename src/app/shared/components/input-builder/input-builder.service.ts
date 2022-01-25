import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { snakeCase } from '@shared/utilities/string';

@Injectable({
	providedIn: 'root',
})
export class InputBuilderService {
	constructor() {}

	formatPayLoad(formGroup: FormGroup): DynamicInput {
		const formValues = formGroup.value;
		return {
			placeholder: formValues.inputPlaceHolder ? formValues.inputPlaceHolder.trim() : '',
			key: formValues.inputLabel ? snakeCase(formValues.inputLabel).trim() : snakeCase(formValues.inputKey),
			label: formValues.inputLabel,
			type: formValues.inputTypes || INPUT_BUILDER_TYPES.FREE_TEXT,
			validations: {
				exists: !!formValues.isRequired,
			},
			options: formValues.inputValues?.map((option: any) => {
				return {
					option: option.choice,
					with_comment: option.withComment || false,
				};
			}),
			dropdown_values_key: formValues.dropdownValues,
			dynamic_document: formValues.dynamic_document,
		};
	}
}
