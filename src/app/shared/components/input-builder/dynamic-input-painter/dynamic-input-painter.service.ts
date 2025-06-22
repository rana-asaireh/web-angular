import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ONE_CHAR_REGEX, ONE_NUM_REGEX } from '@shared/constants/regex';
import { AbstractControl } from '@angular/forms';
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
export const numericRegexCheck = ({ value }: { value: string }): boolean => {
	return ONE_NUM_REGEX.test(value);
};

// Validates that the input contains exactly one character (a–z, A–Z).
export const charRegexCheck = ({ value }: { value: string }): boolean => {
	return ONE_CHAR_REGEX.test(value);
};

/**
 * Replaces the content of an MFA input field with a new character
 * if it's a valid one-digit number, and syncs it with its form control.
 *
 * @param event - The keyboard event from input
 * @param index - The index of the input in the FormArray
 * @param control - The specific form control to update (i.e., mfaFormArray.at(index).get('mfaNum'))
 */
export function handleMfaInputOverwrite({ event, control }: { event: any; control: AbstractControl | null }): void {
	const key: number = event?.keyCode || event?.which;
	const inputChar = String.fromCharCode(key);
	const inputElement = event.target as HTMLInputElement;

	// Replace value if already filled
	if (inputElement.value.length === 1) {
		event.preventDefault();
		inputElement.value = inputChar;
		control?.setValue(inputChar);
	}
}
