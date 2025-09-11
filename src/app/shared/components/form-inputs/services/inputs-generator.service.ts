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
import { cleanHtmlTags, EMAIL_REGEX } from '@shared/constants/regex';
import { EXTENSIONS_MAP, INPUT_BUILDER_TYPES, MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Item } from '@shared/models/dropdown-values.model';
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
	generateFormControl(input: InputBase<any>, defaultEmptyString = true): FormControl {
		const value = input?.value || (defaultEmptyString ? '' : undefined);
		return new FormControl(value, this.generateValidators(input));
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

	getDynamicInputValue(value: any, field: DynamicInput): any {
		let fieldValue;
		if (Array.isArray(value)) {
			if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES && field.multiple) {
				fieldValue = value.map((item: Item) => {
					return item._id;
				});
			} else if (
				field.type !== INPUT_BUILDER_TYPES.MULTIPLE_CHOICES &&
				field.type !== INPUT_BUILDER_TYPES.DROPDOWN_LIST &&
				field.multiple
			) {
				// get item id instead of full object
				const formattedArray = value.map((item: any) => {
					Object.entries(item).forEach((arrayItem: any) => {
						if (arrayItem[1]?._id) {
							item[arrayItem[0]] = arrayItem[1]?._id;
						}
					});
				});
				fieldValue = [...formattedArray];
			} else {
				fieldValue = value;
			}
		} else if (typeof value === 'undefined' || value == null) {
			fieldValue = value;
		} else if (value?._id) {
			fieldValue = value._id;
		} else {
			fieldValue = field?.config?.prefix ? String(value).substring(field?.config?.prefix.length) : String(value);
		}
		return fieldValue;
	}

	generateFileExtensions({ acceptTypes }: { acceptTypes?: string[] }): string[] {
		const extensions: string[] = [];
		if (acceptTypes?.length) {
			acceptTypes.forEach((type: string) => {
				type.split(',').forEach((subType: string) => {
					if (EXTENSIONS_MAP[subType]) {
						extensions.push(...EXTENSIONS_MAP[subType]);
					}
				});
			});
		} else {
			Object.values(EXTENSIONS_MAP).forEach((extension: string[]) => {
				extensions.push(...extension);
			});
		}
		return extensions;
	}

	richTextRequiredValidator(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const rawHtml = control.value || '';
			const plainText = cleanHtmlTags({ htmlContent: rawHtml });
			return plainText ? null : { required: true };
		};
	}

	getEditorValidations({ input }: { input: InputBase }): ValidatorFn[] {
		// Only add the validator if input.validation.exists is true
		return input?.validation?.exists ? [this.richTextRequiredValidator()] : [];
	}
}
