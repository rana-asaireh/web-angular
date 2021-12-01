import { Component, OnInit } from '@angular/core';
import { RegistrationFormService } from './services/registration-form.service';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-registration-form',
	templateUrl: './registration-form.component.html',
	styleUrls: ['./registration-form.component.scss'],
})
export class RegistrationFormComponent implements OnInit {
	registrationFormStep: RegistrationFormStep | undefined;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	activeStepNumber = 0;

	constructor(private registrationFormService: RegistrationFormService) {}

	ngOnInit(): void {
		this.getRegistrationFormStep();
	}

	getRegistrationFormStep(): any {
		this.registrationFormService.getRegistrationFormStep(1).subscribe((stepData: RegistrationFormStep) => {
			this.registrationFormStep = stepData;
			this.registrationStepFormGroup.patchValue({ id: stepData._id });
			this.renderStepSectionsForm(stepData.sections);
		});
	}

	get formGroup(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	sectionFields(sectionIndex: number, fieldIndex: number): FormGroup {
		const stepSection: FormGroup = this.formGroup.controls[sectionIndex] as FormGroup;
		const fieldControl: FormArray = stepSection.controls.fields as FormArray;
		return fieldControl.controls[fieldIndex] as FormGroup;
	}

	subFieldGroup(sectionIndex: number, fieldIndex: number, fieldKey: string, subFieldKey: string): FormGroup {
		const sectionFieldsGroup: FormGroup = this.sectionFields(sectionIndex, fieldIndex).controls[
			fieldKey
		] as FormGroup;
		const fieldsGroup: FormGroup = sectionFieldsGroup.controls[0] as FormGroup;
		return fieldsGroup.controls[subFieldKey] as FormGroup;
	}

	renderStepSectionsForm(stepSections: RegistrationFormSection[]): void {
		stepSections.forEach((section: RegistrationFormSection) => {
			const sectionFieldsGroup: FormGroup[] = [];

			// loop on sections fields schema to generate the form
			section?.fields?.forEach((field: DynamicInput) => {
				const fieldValue = [
					{ first_name: 'ihab', last_name: 'hajii', date_of_birth: '12/3/2010', email: 'ihab@f.com' },
				];

				function generateCompositeFields(value: any): any {
					const compositeFieldsGroup: FormGroup | {} = {};
					field?.children?.map(subGroupItem => {
						compositeFieldsGroup[subGroupItem.key?.trim() as string] = new FormGroup({
							id: new FormControl(subGroupItem._id),
							[subGroupItem.key as string]: new FormControl(value[subGroupItem.key as string]),
						});
					});

					return compositeFieldsGroup;
				}

				sectionFieldsGroup.push(
					new FormGroup({
						id: new FormControl(field._id),
						[field.key as string]: field.children?.length
							? // if composite then create form array of form group for the fields
							  new FormArray(
									fieldValue.map(value => {
										return new FormGroup(generateCompositeFields(value));
									}),
							  )
							: // if not composite generate form control
							  new FormControl(),
					}),
				);
			});

			this.formGroup.push(
				new FormGroup({
					id: new FormControl(section._id),
					title: new FormControl(section.title),
					fields: new FormArray(sectionFieldsGroup),
				}),
			);
		});
	}

	submit(): void {
		console.log(this.registrationStepFormGroup);
		console.log(this.registrationStepFormGroup.value);

		this.registrationFormService
			.submitRegistrationFormStep(this.registrationStepFormGroup.value)
			.subscribe(() => {});
	}

	back(): void {
		--this.activeStepNumber;
	}
}
