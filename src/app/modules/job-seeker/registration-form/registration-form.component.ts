import { Component, OnInit } from '@angular/core';
import { RegistrationFormService } from './services/registration-form.service';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-registration-form',
	templateUrl: './registration-form.component.html',
	styleUrls: ['./registration-form.component.scss'],
})
export class RegistrationFormComponent implements OnInit {
	registrationFormStep: RegistrationFormStep | undefined;
	registrationStepFormArray = new FormArray([]);
	registrationStepFormGroup = new FormGroup({
		registrationStepFormArray: new FormArray([]),
	});
	constructor(private registrationFormService: RegistrationFormService) {}

	ngOnInit(): void {
		this.getRegistrationFormStep();
	}

	getRegistrationFormStep(): any {
		this.registrationFormService.getRegistrationFormStep(1).subscribe((stepData: RegistrationFormStep) => {
			this.registrationFormStep = stepData;
			this.initStepSectionsForm(stepData.sections);
			console.log(stepData);
		});
	}

	get formGroup(): FormArray {
		return this.registrationStepFormGroup.controls.registrationStepFormArray as FormArray;
	}

	stepSection(index: number): FormGroup {
		return this.formGroup.controls[index] as FormGroup;
	}

	sectionFields(sectionIndex: number): FormGroup {
		return this.stepSection(sectionIndex).controls.section_fields as FormGroup;
	}

	sectionField(sectionIndex: number, fieldKey: string): FormGroup {
		return this.sectionFields(sectionIndex).controls[fieldKey] as FormGroup;
	}

	fieldGroup(sectionIndex: number, fieldKey: string): FormGroup {
		return this.sectionField(sectionIndex, fieldKey).controls[0] as FormGroup;
	}

	renderForm(): void {}

	initStepSectionsForm(stepSections: RegistrationFormSection[]): void {
		stepSections.forEach((section: RegistrationFormSection) => {
			const group: any = {};
			const composite: any = {};

			console.log(section?.fields);
			section?.fields?.forEach(field => {
				// group[field.key as string]  =   new FormControl('');
				if (!field.children?.length) {
					group[field.key?.trim() as string] = new FormArray([
						new FormGroup({ [field.key as string]: new FormControl('') }),
					]);
				}
				// composite case
				else {
					field?.children?.forEach(subGroupItem => {
						composite[subGroupItem.key?.trim() as string] = new FormArray([
							new FormGroup({ [subGroupItem.key as string]: new FormControl('') }),
						]);
					});

					console.log(field.key);
					group[field.key?.trim() as string] = new FormArray([new FormGroup(composite)]);
				}
			});

			console.log(group);
			this.formGroup.push(
				new FormGroup({
					// this is section group

					section_title: new FormControl(''),
					section_fields: new FormGroup(group),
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
