import { InputBase } from '../input-base';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class InputsGeneratorService extends InputBase<string> {
	generateFormControl(input: InputBase<any>): FormControl {
		const validators: ValidatorFn[] = [];

		if (input?.validation?.required) {
			validators.push(Validators.required);
		}
		if (input?.validation?.min) {
			validators.push(Validators.minLength(input.validation?.min));
		}
		if (input?.validation?.max) {
			validators.push(Validators.maxLength(input.validation?.max));
		}
		if (input?.type === 'email') {
			validators.push(Validators.email);
		}
		if (input.controlType === 'textbox') {
			validators.push(Validators.maxLength(256));
		}
		// push string limit validator and no spaces only validator
		validators.push(this.noSpacesOnly);

		// here we can add custom validators
		if (input.validation?.custom) {
			validators.push(...(Object.values(input.validation?.custom) as ValidatorFn[]));
		}

		return new FormControl(input?.value || '', validators);
	}

	// generate dynamic input form from schema
	generateFormGroup(inputs: InputBase<any>[]): FormGroup {
		const group: any = {};

		inputs.forEach(input => {
			const validators = [];

			if (input?.validation?.required) {
				validators.push(Validators.required);
			}
			if (input?.validation?.min) {
				validators.push(Validators.minLength(input?.validation?.min));
			}
			if (input?.validation?.max) {
				validators.push(Validators.maxLength(input?.validation?.max));
			}
			if (input?.type === 'email') {
				validators.push(Validators.email);
			}
			if (input.controlType === 'textbox') {
				validators.push(Validators.maxLength(256));
			}
			// push string limit validator and no spaces only validator
			validators.push(this.noSpacesOnly);
			group[input?.key] = new FormControl(input?.value || '', validators);
		});

		return new FormGroup(group);
	}

	noSpacesOnly(abstractControl: AbstractControl): ValidationErrors | null {
		const value = abstractControl.value;
		return value && typeof value === 'string' && !value.trim()
			? {
					noSpacesOnly: true,
			  }
			: null;
	}
}
