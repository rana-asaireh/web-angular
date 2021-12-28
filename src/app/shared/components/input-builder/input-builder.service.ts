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
			key: formValues.inputLabel
				? snakeCase(formValues.inputLabel).trim().replace('.', '')
				: snakeCase(formValues.inputKey).replace('.', ''),
			label: formValues.inputLabel,
			type: formValues.inputTypes || INPUT_BUILDER_TYPES.FREE_TEXT,
			validations: {
				exists: !!formValues.isRequired,
				isFloat: !!formValues.isFloat,
				isEmail: !!formValues.isEmail,
				...(!!formValues.min && { min: formValues.min }),
				...(!!formValues.max && { max: formValues.max }),
			},
			options: formValues.inputValues?.map((option: any) => {
				return {
					option: option.choice,
					with_comment: option.withComment || false,
				};
			}),
			dropdown_values_key: formValues.dropdownValues,
			dependency: formValues.dependency,
		};
	}
}
