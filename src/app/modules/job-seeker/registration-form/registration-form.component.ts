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
		// console.log(this.formGroup)
		// console.log(sectionIndex)
		const fieldControl: FormArray = stepSection.controls.fields as FormArray;
		return fieldControl.controls[fieldIndex] as FormGroup;
	}

	subFieldGroup(
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number,
		fieldKey: string,
		subFieldKey: string,
	): FormGroup {
		const sectionFieldsGroup: FormGroup = this.sectionFields(sectionIndex, fieldIndex).controls[
			fieldKey
		] as FormGroup;
		// console.log(this.sectionFields(sectionIndex, fieldIndex))
		// console.log(subIndex)
		// console.log(sectionFieldsGroup.controls[subIndex])
		// console.log(sectionFieldsGroup.controls)
		const fieldsGroup: FormGroup = sectionFieldsGroup.controls[mainCompositeFieldIndex] as FormGroup;
		// console.log(subIndex)
		// console.log(fieldsGroup)
		return fieldsGroup.controls[subFieldKey] as FormGroup;
	}

	renderStepSectionsForm(stepSections: RegistrationFormSection[]): void {
		// const values = { first_name: 'ihab', last_name: 'hajii', date_of_birth: '12/3/2010', email: 'ihab@f.com' };
		stepSections.forEach((section: RegistrationFormSection) => {
			let sectionFieldsGroup: FormGroup[] = [];

			// loop on sections fields schema to generate the form
			section?.fields?.forEach((field: DynamicInput) => {
				// this.generateFieldFormControls(field, sectionFieldsGroup);

				// console.log(this.generateFieldFormControls(field, sectionFieldsGroup))
				sectionFieldsGroup = [...this.generateFieldFormControls(field, sectionFieldsGroup)];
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

	generateFieldFormControls(field: DynamicInput, sectionFieldsGroup: FormGroup[] = []): FormGroup[] {
		// TODO will read from api
		const fieldValue = {
			first_name: 'ihab',
			last_name: 'hajii',
			date_of_birth: '12/3/2010',
			email: 'ihab@f.com',
			work_experience: [{ last_1name: 'composite last name' }],
		};
		console.log(sectionFieldsGroup);
		console.log(field);
		console.log(field.children?.length);
		sectionFieldsGroup.push(
			new FormGroup({
				id: new FormControl(field._id),
				[field.key as string]: field.children?.length
					? // if composite then create form array of form group for the fields
					  new FormArray(
							fieldValue[field.key as string]
								? fieldValue[field.key as string].map((compositeValue: any) => {
										return new FormGroup(
											this.generateCompositeFieldsControls(field, compositeValue),
										);
								  })
								: // init empty composite if no already filled values
								  [new FormGroup(this.generateCompositeFieldsControls(field))],
					  )
					: // if not composite generate form control
					  new FormControl(fieldValue[field.key as string] ? fieldValue[field.key as string] : null),
			}),
		);

		return sectionFieldsGroup;
	}

	generateCompositeFieldsControls(field: DynamicInput, compositeValue: any | null = null): any {
		const compositeFieldsGroup: FormGroup | {} = {};
		field?.children?.map(subGroupItem => {
			compositeFieldsGroup[subGroupItem.key?.trim() as string] = new FormGroup({
				id: new FormControl(subGroupItem._id),
				[subGroupItem.key as string]: new FormControl(
					compositeValue ? compositeValue[subGroupItem.key as string] : '',
				),
			});
		});

		console.log(compositeFieldsGroup);
		return compositeFieldsGroup;
	}

	subFieldArrayOfGroup(sectionIndex: number, fieldIndex: number, fieldKey: string): FormArray {
		return this.sectionFields(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
	}
	addMoreFields(sectionIndex: number, fieldIndex: number, fieldKey: string): void {
		const fieldControl: FormArray = this.sectionFields(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
		// get sub field compooo fields
		console.log(fieldControl);
		console.log(fieldControl.controls);
		const fieldSchema = this.registrationFormStep?.sections[sectionIndex]?.fields?.[fieldIndex];
		if (fieldSchema) {
			fieldControl.push(new FormGroup(this.generateCompositeFieldsControls(fieldSchema)));
		}
		// console.log(this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex])

		// // console.log(this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex])
		// this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex].children.push(this.registrationFormStep?.sections[sectionIndex].fields[fieldIndex].children[0])
		console.log(this.registrationStepFormGroup);
	}

	submit(): void {
		console.log(this.registrationStepFormGroup);
		setTimeout(() => {
			console.log(this.registrationStepFormGroup.value);
		});

		// this.registrationFormService
		// 	.submitRegistrationFormStep(this.registrationStepFormGroup.value)
		// 	.subscribe(() => {});
	}

	back(): void {
		--this.activeStepNumber;
	}
}
