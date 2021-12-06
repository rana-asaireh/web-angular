import { Component, OnInit } from '@angular/core';
import { RegistrationFormService } from './services/registration-form.service';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-registration-form',
	templateUrl: './registration-form.component.html',
	styleUrls: ['./registration-form.component.scss'],
})
export class RegistrationFormComponent implements OnInit {
	profileData!: Profile;
	registrationFormStep: RegistrationFormStep | undefined;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	activeStepNumber = 0;

	constructor(
		private registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getRegistrationFormData();
	}

	getRegistrationFormData(): any {
		this.registrationFormService.getRegistrationFormData().subscribe((data: Profile) => {
			console.log(data);
			this.profileData = data;
			this.getRegistrationFormStep();
		});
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

		const fieldsGroup: FormGroup = sectionFieldsGroup.controls[mainCompositeFieldIndex] as FormGroup;

		return fieldsGroup.controls[subFieldKey] as FormGroup;
	}

	renderStepSectionsForm(stepSections: RegistrationFormSection[]): void {
		stepSections.forEach((section: RegistrationFormSection) => {
			let sectionFieldsGroup: FormGroup[] = [];

			// loop on sections fields schema to generate the form
			section?.fields?.forEach((field: DynamicInput) => {
				field.value = this.profileData[field.key];
				field.answer = this.profileData[field.key];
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

	// to handle update case to fill values for composite fields
	generateSubFieldInput(
		subfield: DynamicInput,
		fieldKey: string,
		subFieldKey: string,
		compositeIndex: number,
	): DynamicInput {
		subfield.answer = this.profileData[fieldKey]?.[compositeIndex]
			? this.profileData[fieldKey][compositeIndex][subFieldKey]
			: [];
		return subfield;
	}

	generateFieldFormControls(field: DynamicInput, sectionFieldsGroup: FormGroup[] = []): FormGroup[] {
		sectionFieldsGroup.push(
			new FormGroup({
				id: new FormControl(field._id),
				[field.key as string]: field.children?.length
					? // if composite then create form array of form group for the fields
					  new FormArray(
							this.profileData[field.key as string]
								? this.profileData[field.key as string].map((compositeValue: any) => {
										// console.log(field.key)
										return new FormGroup(
											this.generateCompositeFieldsControls(field, compositeValue),
										);
								  })
								: // init empty composite if no already filled values
								  [new FormGroup(this.generateCompositeFieldsControls(field))],
					  )
					: // if not composite generate form control
					field.type === 'multiple_choices'
					? new FormArray([])
					: new FormControl(
							this.profileData[field.key as string] ? this.profileData[field.key as string] : '',
					  ),
			}),
		);

		return sectionFieldsGroup;
	}

	generateCompositeFieldsControls(field: DynamicInput, compositeValue: any | null = null): any {
		const compositeFieldsGroup: FormGroup | {} = {};
		field?.children?.forEach(subGroupItem => {
			compositeFieldsGroup[subGroupItem.key?.trim() as string] = new FormGroup({
				id: new FormControl(subGroupItem._id),
				[subGroupItem.key as string]:
					subGroupItem.type === 'multiple_choices'
						? new FormArray([])
						: new FormControl(compositeValue ? compositeValue[subGroupItem.key as string] : ''),
			});
		});

		return compositeFieldsGroup;
	}

	subFieldArrayOfGroup(sectionIndex: number, fieldIndex: number, fieldKey: string): FormArray {
		return this.sectionFields(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
	}

	addMoreFields(sectionIndex: number, fieldIndex: number, fieldKey: string): void {
		const fieldControl: FormArray = this.sectionFields(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
		const fieldSchema = this.registrationFormStep?.sections[sectionIndex]?.fields?.[fieldIndex];
		if (fieldSchema) {
			fieldControl.push(new FormGroup(this.generateCompositeFieldsControls(fieldSchema)));
		}
	}

	submit(): void {
		console.log(this.registrationStepFormGroup);
		console.log(this.registrationStepFormGroup.value);
		this.registrationFormService
			.submitRegistrationFormStep(this.registrationStepFormGroup.value)
			.subscribe(() => {});
	}

	deleteCompositeField(
		field: any,
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number,
		fieldKey: string,
	): void {
		const fieldControl: FormArray = this.sectionFields(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_you_want_to_delete',
			{
				label: field.label,
			},
		);
		modalReference.result.then(
			() => {
				fieldControl.removeAt(mainCompositeFieldIndex);
			},
			() => {},
		);
	}

	back(): void {
		--this.activeStepNumber;
	}
}
