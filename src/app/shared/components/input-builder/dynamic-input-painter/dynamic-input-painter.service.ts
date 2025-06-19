import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ONE_NUM_REGEX } from '@shared/constants/regex';

@Injectable({
	providedIn: 'root',
})
export class DynamicInputPainterService {
	trimValue({ form, inputKey }: { form: FormGroup; inputKey: string }): void {
		const formControl = form.controls?.[inputKey];
		formControl?.setValue(formControl?.value?.trim());
	}
}

// Validates that the input contains exactly one numeric digit (0–9).
export const oneNumberCheck = ({ value }: { value: string }): boolean => {
	return ONE_NUM_REGEX.test(value);
};
