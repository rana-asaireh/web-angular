import { FormGroup } from '@angular/forms';
import { COMPOSITE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { RegistrationFormSection } from '@shared/models/registration-form.model';
import { yearMonthDay } from './dates';

export function formatStepSectionsFormToApiData({
	registrationStepFormGroup,
}: {
	registrationStepFormGroup: FormGroup;
}): { [key in string]: any } {
	const formValues = registrationStepFormGroup.getRawValue();
	const stepData = {};
	formValues.sections.forEach((section: RegistrationFormSection) => {
		section.fields.forEach((field: DynamicInput) => {
			if (field.type === COMPOSITE) {
				field[field.key].forEach((subField: any) => {
					if (subField) {
						Object.keys(subField).forEach((subFieldKey: string) => {
							if (subField[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
								stepData[subFieldKey] = yearMonthDay(subField[subFieldKey][subFieldKey]);
							} else {
								stepData[subFieldKey] = subField[subFieldKey][subFieldKey];
							}
						});
					}
				});
			}
			if (field.type === INPUT_BUILDER_TYPES.DATE) {
				stepData[field.key] = yearMonthDay(field[field.key]);
			} else {
				stepData[field.key] = field[field.key];
			}
		});
	});
	return stepData;
}
