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
import { FileUpload } from '../components/file-upload/file-upload';
import { DOC_EXTENSIONS, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { TextBox } from '../components/text-box/text-box';
import { PhoneInput } from '../components/phone-input/phone-input';
import { EMAIL_REGEX, NAME_REGEX } from '@shared/constants/regex';

@Injectable({ providedIn: 'root' })
export class InputsGeneratorService extends InputBase<string> {
	generateValidators(input: InputBase<any>): ValidatorFn[] {
		const validators: ValidatorFn[] = [];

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
			validators.push(Validators.maxLength(256));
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
			return EMAIL_REGEX.test(control.value?.toLowerCase()) ? null : { email: true };
		};
	}

	textLengthValidator(length: number): ValidatorFn {
		return (control: AbstractControl) => {
			const value: string = control.value;
			if (value && value.length !== +length) {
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

	nominationInputs(): any {
		return [
			new TextBox({
				key: 'first_name',
				value: '',
				label: 'man_power_plan.first_name',
				validation: {
					required: true,
					min: 2,
					max: 50,
					pattern: NAME_REGEX,
				},
			}),
			new TextBox({
				key: 'last_name',
				value: '',
				label: 'man_power_plan.last_name',
				validation: {
					required: true,
					min: 2,
					max: 50,
					pattern: NAME_REGEX,
				},
			}),
			new PhoneInput({
				key: 'phone_number',
				type: 'phone-input',
				label: 'man_power_plan.phone_number',
				value: '',
				validation: { required: true },
			}),
			new TextBox({
				key: 'email',
				type: 'email',
				label: 'man_power_plan.email',
				validation: { required: true },
			}),
			new FileUpload({
				key: 'cv',
				label: '',
				value: '',
				config: {
					hideTopLabel: true,
					accept: '.pdf,.doc,.docx',
					extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
					icon: 'upload_file',
					classes: 'text-primary fs-40',
					mainHint: 'man_power_plan.upload_cv',
					fileMaxSize: 3,
					disableDeleteButton: false,
					showPreviewContainer: true,
				},
			}),
		];
	}
}
