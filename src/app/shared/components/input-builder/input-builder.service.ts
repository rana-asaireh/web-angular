import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Injectable({
	providedIn: 'root',
})
export class InputBuilderService {
	constructor() {}

	formatPayLoad(formGroup: FormGroup): DynamicInput {
		const formValues = formGroup.value;
		return {
			_id: '',
			placeholder: formValues.inputPlaceHolder ? formValues.inputPlaceHolder : '',
			label: formValues.inputLabel,
			type: formValues.inputTypes,
			with_comment: formValues.withComment || false,
			validations: {
				exists: !!formValues.isRequired,
			},
			options: formValues.inputValues?.map((option: any) => {
				return {
					option: option.choice,
				};
			}),
			dropdown_values_key: formValues.dropdownValues,
		};
	}
}
