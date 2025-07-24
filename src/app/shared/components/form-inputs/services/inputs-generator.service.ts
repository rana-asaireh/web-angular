import { InputBase } from '../input-base';
import {
	AbstractControl,
	FormArray,
	FormControl,
	FormGroup,
	ValidationErrors,
	ValidatorFn,
	Validators,
} from '@angular/forms';
import { Injectable } from '@angular/core';
import { EMAIL_REGEX } from '@shared/constants/regex';
import { MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';
import { Editor } from '@shared/components/editor/editor';

@Injectable({ providedIn: 'root' })
export class InputsGeneratorService extends InputBase<string> {
	generateValidators(input: InputBase<any>): ValidatorFn[] {
		const validators: ValidatorFn[] = [];

		if (input instanceof Editor) {
			return this.getEditorValidations({ input });
		}

		if (input?.validation?.required || input?.validation?.exists) {
			validators.push(Validators.required);
		}
		if (input?.validation?.min && input?.type !== 'number') {
			validators.push(Validators.minLength(input.validation?.min));
		}
		if (input?.validation?.number_of_characters) {
			validators.push(
				this.textLengthValidator(
					+input?.validation?.number_of_characters - (input.config?.prefix?.length || 0),
				),
			);
		}
		if (input?.validation?.max && input?.type !== 'number') {
			validators.push(Validators.maxLength(input.validation?.max));
		} else if (input.controlType === 'textbox' && !input?.config?.isFilterField) {
			validators.push(Validators.maxLength(MAX_INPUT_CHARACTERS_LIMIT));
		}
		if (input?.type === 'email') {
			validators.push(this.emailValidator());
		}
		// push string limit validator and no spaces only validator
		validators.push(this.noSpacesOnly);

		// here we can add custom validators
		if (input.validation?.custom) {
			validators.push(...(Object.values(input.validation?.custom) as ValidatorFn[]));
		}

		return validators;
	}
	generateFormControl(input: InputBase<any>): FormControl {
		return new FormControl(input?.value || '', this.generateValidators(input));
	}

	generateFormArray(input: InputBase<any>): FormArray {
		return new FormArray([], this.generateValidators(input));
	}

	// generate dynamic input form from schema
	generateFormGroup(inputs: InputBase<any>[]): FormGroup {
		const group: any = {};

		inputs.forEach(input => {
			group[input?.key] = new FormControl(input?.value || '', this.generateValidators(input));
		});

		return new FormGroup(group);
	}

	emailValidator(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			return !control.value || EMAIL_REGEX.test(control.value?.toLowerCase()) ? null : { email: true };
		};
	}

	textLengthValidator(length: number): ValidatorFn {
		return (control: AbstractControl) => {
			const value: string = control.value;
			if (value && value.length !== length) {
				return { lengthError: true };
			}
			return null;
		};
	}

	noSpacesOnly(abstractControl: AbstractControl): ValidationErrors | null {
		const value = abstractControl.value;
		return value && typeof value === 'string' && !value.trim()
			? {
					noSpacesOnly: true,
			  }
			: null;
	}

	richTextRequired(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const html = control.value || '';

			const cleaned = html
				.replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
				.replace(/<head[\s\S]*?>[\s\S]*?<\/head>/gi, '')
				.replace(/<[^>]*>/g, '') // remove remaining HTML tags
				.replace(/&nbsp;/gi, '')
				.trim();
			return cleaned ? null : { required: true };
		};
	}

	getEditorValidations({ input }: { input: InputBase }): ValidatorFn[] {
		const validators: ValidatorFn[] = [];
		if (input?.validation?.exists) {
			validators.push(this.richTextRequired());
		}
		return validators;
	}
}
