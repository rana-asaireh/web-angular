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
		if (input?.validation?.max && input?.type !== 'number') {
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

	noSpacesOnly(abstractControl: AbstractControl): ValidationErrors | null {
		const value = abstractControl.value;
		return value && typeof value === 'string' && !value.trim()
			? {
					noSpacesOnly: true,
			  }
			: null;
	}

	nominationInputs(): { sectionInputs: InputBase[]; classes?: string }[] {
		return [
			{
				sectionInputs: [
					new TextBox({
						key: 'first_name',
						value: '',
						label: 'man_power_plan.first_name',
						validation: {
							required: true,
						},
					}),
					new TextBox({
						key: 'last_name',
						value: '',
						label: 'man_power_plan.last_name',
						validation: {
							required: true,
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
				],
				classes: 'w-100 col-lg-6 d-flex flex-wrap  fit-height-content',
			},
			{
				sectionInputs: [
					new FileUpload({
						key: 'cv',
						label: 'man_power_plan.upload_cv',
						value: '',
						config: {
							hideTopLabel: true,
							accept: '.pdf,.doc,.docx',
							extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
							icon: 'ri-file-pdf-line',
							classes: 'text-primary fs-40',
							mainHint: 'man_power_plan.upload_cv',
							subHint: 'job_seeker.maximum_upload_3_mb',
							fileMaxSize: 3,
							disableDeleteButton: false,
							showPreviewContainer: true,
						},
					}),
				],
				classes: 'w-100 px-2 col-lg-6 d-flex flex-wrap',
			},
		];
	}
}
