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
	sections = new FormArray([]);
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});

	constructor(private registrationFormService: RegistrationFormService) {}

	ngOnInit(): void {
		this.getRegistrationFormStep();
	}

	getRegistrationFormStep(): any {
		this.registrationFormService.getRegistrationFormStep(1).subscribe((stepData: RegistrationFormStep) => {
			this.registrationFormStep = stepData;
			this.registrationStepFormGroup.patchValue({ id: stepData._id });
			this.initStepSectionsForm(stepData.sections);
			console.log(stepData);
		});
	}

	get formGroup(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	stepSection(index: number): FormGroup {
		return this.formGroup.controls[index] as FormGroup;
	}

	sectionFields(sectionIndex: number, fieldIndex: number): FormGroup {
		const fieldControl: FormArray = this.stepSection(sectionIndex).controls.fields as FormArray;
		return fieldControl.controls[fieldIndex] as FormGroup;
	}

	fieldGroup(sectionIndex: number, fieldIndex: number, fieldKey: string): FormGroup {
		console.log(this.sectionFields(sectionIndex, fieldIndex).controls[fieldKey]);
		return this.sectionFields(sectionIndex, fieldIndex).controls[fieldKey] as FormGroup;
	}

	subFieldGroup(sectionIndex: number, fieldIndex: number, fieldKey: string, subFieldKey: string): FormGroup {
		const fg: FormGroup = this.fieldGroup(sectionIndex, fieldIndex, fieldKey).controls[0] as FormGroup;
		return fg.controls[subFieldKey] as FormGroup;
	}

	// subFieldGroup(sectionIndex: number, fieldIndex: number, fieldKey: string, subFieldKey: string): FormGroup {
	//     console.log(this.fieldGroup(sectionIndex, fieldIndex, fieldKey))
	// 	const subFieldGroup: FormArray = this.fieldGroup(sectionIndex, fieldIndex, fieldKey) as FormArray;
	// 	return subFieldGroup.controls[0] as FormGroup;
	// }

	renderForm(): void {}

	initStepSectionsForm(stepSections: RegistrationFormSection[]): void {
		stepSections.forEach((section: RegistrationFormSection) => {
			const groupArr: FormGroup[] = [];

			section?.fields?.forEach((field: DynamicInput) => {
				const fieldValue = [
					{ first_name: 'ihab', last_name: 'hajii', date_of_birth: '12/3/2010', email: 'ihab@f.com' },
					// {first_name: 'ahmad', last_name: 'saa', date_of_birth: '12/3/2010', email: 'ahmad@f.com'},
				];

				// TODO enhancements
				function generateCompositeFields(value: any): any {
					console.log(value);
					const composite: any = {};
					field?.children?.map(subGroupItem => {
						composite[subGroupItem.key?.trim() as string] = new FormGroup({
							id: new FormControl(subGroupItem._id),
							[subGroupItem.key as string]: new FormControl(value[subGroupItem.key as string]),
						});
					});

					return composite;
				}

				groupArr.push(
					new FormGroup({
						id: new FormControl(field._id),
						[field.key as string]: field.children?.length
							? new FormArray(
									fieldValue.map(value => {
										return new FormGroup(generateCompositeFields(value));
									}),
							  )
							: new FormControl(),
					}),
				);
			});

			this.formGroup.push(
				new FormGroup({
					id: new FormControl(section._id),
					title: new FormControl(section.title),
					fields: new FormArray(groupArr),
				}),
			);
		});

		console.log(this.registrationStepFormGroup);
	}

	submit(): void {
		console.log(this.registrationStepFormGroup);
		console.log(this.registrationStepFormGroup.value);
	}
}
