import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dependency, DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, INPUT_DEPENDENCY_ACTIONS, INPUT_DEPENDENCY_CONDITIONS } from '@shared/constants';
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
				? snakeCase(formValues.inputLabel)?.trim()?.replace(/\./g, '')
				: snakeCase(formValues.inputKey)?.replace(/\./g, ''),
			label: formValues.inputLabel,
			type: formValues.inputTypes || INPUT_BUILDER_TYPES.FREE_TEXT,		
			...(!!formValues.multiple && { multiple: formValues.multiple }),
			validations: {
				exists: !!formValues.isRequired,
				isFloat: !!formValues.isFloat,
				isEmail: !!formValues.isEmail,
				...(!!formValues.isUnique && { isUnique: formValues.isUnique }),
				...(!!(formValues.min && formValues.inputLength) && { min: formValues.min }),
				...(!!(formValues.max && formValues.inputLength) && { max: formValues.max }),
				...(!!formValues.accepted_upload_types && { isIn: formValues.accepted_upload_types }),
			},
			config: {
				...(!!formValues.withBar && { with_bar: formValues.withBar }),
				...(!!formValues.vertical && { vertical: formValues.vertical }),
			},
			options: formValues.inputValues?.map((option: any) => {
				return {
					_id: option._id,
					option: option.choice,
					with_comment: option.withComment || false,
				};
			}),
			dropdown_values_key: formValues.dropdownValues,
			dependency: formValues.dependency,
		};
	}

	checkIfAllDependenciesAreValid(dependencies: Dependency[]): boolean {
		return dependencies?.every((dependency: Dependency) => {
			return (
				((dependency.affected_field &&
					dependency.condition &&
					dependency.action &&
					dependency.action !== INPUT_DEPENDENCY_ACTIONS.SET_VALUE) ||
					(dependency.affected_field &&
						dependency.condition &&
						dependency.action === INPUT_DEPENDENCY_ACTIONS.SET_VALUE &&
						dependency.affected_field_value)) &&
				(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.HAS_VALUE ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL &&
						(dependency.affecting_field_value.length || dependency.affecting_field_value.year)) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_EQUALS_VALUE &&
						(dependency.affecting_field_value.length || dependency.affecting_field_value.year) &&
						dependency.other_field_to_be_equaled) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_SAME_VALUE &&
						dependency.other_field_to_be_equaled))
			);
		});
	}
}
