import { Component, OnInit } from '@angular/core';
import { RegistrationFormService } from './services/registration-form.service';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Profile } from '@shared/models/profile.model';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES, INPUT_DEPENDENCY_ACTIONS } from '@shared/constants';
import { yearMonthDay } from '@shared/utilities/dates';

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
	// TODO:: type
	formSections: any;
	stepsCount = 0;
	activeStepNumber = 1;
	isSubmitDisabled = false;
	formActionTypes = {
		next: 'next',
		back: 'back',
	};

	constructor(
		private registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getRegistrationFormData();
	}

	navigateToProfile(): void {
		this.router.navigate(['/job-seeker/profile']);
	}

	// TODO:: check with abu mousa radio values should be string
	// TODO:: check with abu mousa date format issue

	getRegistrationFormData(actionType: string = this.formActionTypes.next): any {
		this.registrationFormService.getRegistrationFormData().subscribe((data: Profile) => {
			if (!data.completed) {
				this.profileData = data;
				this.activeStepNumber =
					actionType === this.formActionTypes.back ? --this.activeStepNumber : data.complete_step;
				this.getRegistrationFormStep(this.activeStepNumber);
			} else {
				this.navigateToProfile();
			}
		});
	}

	getRegistrationFormStep(activeStep: number = 1): any {
		this.registrationFormService
			.getRegistrationFormStep(activeStep + 1)
			.subscribe((stepData: RegistrationFormStep) => {
				this.registrationFormStep = stepData;
				this.stepsCount = stepData.steps_count;
				this.registrationStepFormGroup.patchValue({ id: stepData._id });
				this.renderStepSectionsForm(stepData.sections);
				this.formSections = [...stepData.sections];
			});
	}

	get formGroup(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	section(sectionIndex: number): FormGroup {
		return this.formGroup.controls[sectionIndex] as FormGroup;
	}

	sectionFields(sectionIndex: number): FormArray {
		return this.section(sectionIndex)?.controls.fields as FormArray;
	}

	sectionField(sectionIndex: number, fieldIndex: number): FormGroup {
		return this.sectionFields(sectionIndex)?.controls[fieldIndex] as FormGroup;
	}

	subFieldGroup(
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number,
		fieldKey: string,
		subFieldKey: string,
	): FormGroup {
		const sectionFieldsGroup: FormGroup = this.sectionField(sectionIndex, fieldIndex).controls[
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

		this.applyDependencies();
	}

	sectionFieldSchema(sectionIndex: number, fieldIndex: number): DynamicInput {
		return this.registrationFormStep.sections[sectionIndex].fields[fieldIndex];
	}

	// doAction(sectionIndex: number , fieldIndex: number, action: string): void {
	//     if (!this.registrationFormStep.sections[sectionIndex].fields[fieldIndex].validations) {
	//         this.registrationFormStep.sections[sectionIndex].fields[fieldIndex].validations = {}
	//     }
	//     console.log(this.registrationFormStep.sections[sectionIndex].fields[fieldIndex])
	//     this.registrationFormStep.sections[sectionIndex].fields[fieldIndex].validations.exists = false;
	// }

	getAffectField(targetInputId: string): any {
		let fieldIndex = -1;
		return this.registrationFormStep?.sections
			.map((section: RegistrationFormSection, sectionIndex: number) => {
				// TODO :: handle fields in composite

				fieldIndex = section.fields.findIndex((field: DynamicInput) => {
					return field._id === targetInputId;
				});
				return {
					fieldIndex,
					field: section.fields[fieldIndex],
					sectionIndex,
				};
			})
			.filter((targetFields: { sectionIndex: number; fieldIndex: number; field: DynamicInput }) => {
				return targetFields.sectionIndex !== -1 && targetFields.fieldIndex !== -1;
			});
	}

	fieldUpdated($event: any): void {
		console.log($event);
		// TODO:: type

		$event.input.dependency.forEach((dependency: any) => {
			const targetFieldIndex = this.getAffectField(dependency.affected_field);

			if (this.registrationFormStep && targetFieldIndex && targetFieldIndex[0]) {
				if (
					dependency.action === INPUT_DEPENDENCY_ACTIONS.OPTIONAL ||
					dependency.action === INPUT_DEPENDENCY_ACTIONS.REQUIRED
				) {
					console.log(dependency.affecting_field_value);
					if (
						dependency.condition === 'value_equal' &&
						dependency.affecting_field_value.includes($event.event.value)
					) {
						console.log(targetFieldIndex);
						this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
							targetFieldIndex[0].fieldIndex
						].validations = {
							...this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
								targetFieldIndex[0].fieldIndex
							].validations,
							exists: dependency.action === INPUT_DEPENDENCY_ACTIONS.OPTIONAL ? false : true,
						};
					} else if (
						dependency.condition === 'value_equal' &&
						!dependency.affecting_field_value.includes($event.event.value)
					) {
						this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
							targetFieldIndex[0].fieldIndex
						].validations = {
							...this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
								targetFieldIndex[0].fieldIndex
							].validations,
							exists: dependency.action === INPUT_DEPENDENCY_ACTIONS.OPTIONAL ? true : false,
						};
					}
				} else if (
					dependency.action === INPUT_DEPENDENCY_ACTIONS.DISABLE ||
					dependency.action === INPUT_DEPENDENCY_ACTIONS.ENABLE
				) {
					if (
						dependency.condition === 'value_equal' &&
						dependency.affecting_field_value.includes($event.event.value)
					) {
						dependency.action === INPUT_DEPENDENCY_ACTIONS.DISABLE
							? this.sectionField(
									targetFieldIndex[0].sectionIndex,
									targetFieldIndex[0].fieldIndex,
							  ).disable()
							: this.sectionField(
									targetFieldIndex[0].sectionIndex,
									targetFieldIndex[0].fieldIndex,
							  ).enable();
					} else if (
						dependency.condition === 'value_equal' &&
						!dependency.affecting_field_value.includes($event.event.value)
					) {
						dependency.action === INPUT_DEPENDENCY_ACTIONS.DISABLE
							? this.sectionField(
									targetFieldIndex[0].sectionIndex,
									targetFieldIndex[0].fieldIndex,
							  ).enable()
							: this.sectionField(
									targetFieldIndex[0].sectionIndex,
									targetFieldIndex[0].fieldIndex,
							  ).disable();
					}
				} else if (
					dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW ||
					dependency.action === INPUT_DEPENDENCY_ACTIONS.HIDE
				) {
					if (
						dependency.condition === 'value_equal' &&
						dependency.affecting_field_value.includes($event.event.value)
					) {
						dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW
							? (this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
									targetFieldIndex[0].fieldIndex
							  ].isHidden = false)
							: (this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
									targetFieldIndex[0].fieldIndex
							  ].isHidden = true);
					} else if (
						dependency.condition === 'value_equal' &&
						!dependency.affecting_field_value.includes($event.event.value)
					) {
						dependency.action === INPUT_DEPENDENCY_ACTIONS.SHOW
							? (this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
									targetFieldIndex[0].fieldIndex
							  ].isHidden = true)
							: (this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
									targetFieldIndex[0].fieldIndex
							  ].isHidden = false);
					}
				}
				// TODO :: when set value action when need in builder to show affected_field_value: field to fill it ,
				else if (dependency.action === INPUT_DEPENDENCY_ACTIONS.SET_VALUE) {
					if (
						dependency.condition === 'value_equal' &&
						dependency.affecting_field_value.includes($event.event.value)
					) {
						console.log(
							this.sectionField(targetFieldIndex[0].sectionIndex, targetFieldIndex[0].fieldIndex),
						);
						console.log(dependency.affected_field_value);
						console.log(targetFieldIndex[0]);
						this.sectionField(targetFieldIndex[0].sectionIndex, targetFieldIndex[0].fieldIndex).patchValue({
							[targetFieldIndex[0].field.key]: dependency.affected_field_value,
						});
					} else if (
						dependency.condition === 'value_equal' &&
						!dependency.affecting_field_value.includes($event.event.value)
					) {
					}
				}
				this.registrationFormStep.sections[targetFieldIndex[0].sectionIndex].fields[
					targetFieldIndex[0].fieldIndex
				].keyReference = Math.random();
			}

			// if (dependency.affecting_field_value === $event.event.value) {
			//     console.log(dependency)
			//     console.log($event.event.value)
			//     // affecting (value equals = '') -> affected
			//
			//
			//     // 1- get the affecting field value if its the goal then continue if it has_value
			//     // 2- get the affected_field target
			//     // apply the action
			//     // this.getAffectedField(dependency.affected_field);
			//     // when condition
			//
			//     console.log(targetFieldIndex)
			//     console.log('---------------')
			//
			//
			// }
		});
	}

	applyDependencies(): void {
		console.log(this.registrationFormStep?.sections);
		this.registrationFormStep?.sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: DynamicInput) => {
				if (field.dependency.length) {
					console.log(field.label);
					console.log(field.dependency);
				}
			});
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
										return new FormGroup(
											this.generateCompositeFieldsControls(field, compositeValue),
										);
								  })
								: // init empty composite if no already filled values
								  [new FormGroup(this.generateCompositeFieldsControls(field))],
					  )
					: // if not composite generate form control
					field.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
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
					subGroupItem.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES
						? new FormArray([])
						: new FormControl(compositeValue ? compositeValue[subGroupItem.key as string] : ''),
			});
		});

		return compositeFieldsGroup;
	}

	subFieldArrayOfGroup(sectionIndex: number, fieldIndex: number, fieldKey: string): FormArray {
		return this.sectionField(sectionIndex, fieldIndex)?.controls[fieldKey] as FormArray;
	}

	addMoreFields(sectionIndex: number, fieldIndex: number, fieldKey: string): void {
		const fieldControl: FormArray = this.sectionField(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
		const fieldSchema = this.registrationFormStep?.sections[sectionIndex]?.fields?.[fieldIndex];
		if (fieldSchema) {
			fieldControl.push(new FormGroup(this.generateCompositeFieldsControls(fieldSchema)));
		}
	}

	submit(): void {
		this.isSubmitDisabled = true;
		console.log(this.registrationStepFormGroup.getRawValue());
		console.log(this.registrationStepFormGroup.value);
		const formValues = this.registrationStepFormGroup.getRawValue();
		formValues.sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: any) => {
				Object.keys(field).forEach((fieldKey: string) => {
					// console.log(fieldKey)
					// console.log(field)
					// TODO:: optimaize perfoemance and naming
					field[fieldKey] = yearMonthDay(field[fieldKey]);
				});
			});
		});
		console.log(formValues);
		this.registrationFormService.submitRegistrationFormStep(formValues).subscribe(
			(data: Profile) => {
				if (!data.completed) {
					this.activeStepNumber = data.complete_step;
					this.registrationStepFormGroup.setControl('sections', new FormArray([]));
					this.getRegistrationFormData();
				} else {
					const userData = this.currentUserService.getUserData();
					userData.user.completed = data.completed;
					this.currentUserService.setUserData(userData, true);
					this.navigateToProfile();
				}
				this.isSubmitDisabled = false;
			},
			() => {
				this.isSubmitDisabled = false;
			},
		);
	}

	deleteCompositeField(
		field: any,
		sectionIndex: number,
		fieldIndex: number,
		mainCompositeFieldIndex: number,
		fieldKey: string,
	): void {
		const fieldControl: FormArray = this.sectionField(sectionIndex, fieldIndex).controls[fieldKey] as FormArray;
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

	getCountryId(sectionIndex: number): string {
		const countryIndex = this.registrationFormStep?.sections[sectionIndex].fields.findIndex(
			(field: DynamicInput) => {
				return field.dropdown_values_key === DROPDOWN_VALUES.COUNTRIES;
			},
		);

		if (typeof countryIndex !== 'undefined' && countryIndex > -1) {
			const selectedCountry = this.registrationFormStep?.sections[sectionIndex].fields[countryIndex as number];
			if (selectedCountry) {
				return this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key].value
					? this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key].value._id
						? this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key].value
								._id
						: this.sectionField(sectionIndex, countryIndex as number)?.controls[selectedCountry.key].value
					: '';
			}
			return '';
		} else {
			return '';
		}
	}

	onViewAllJobsClick(): void {
		if (this.formGroup?.dirty) {
			const modal = this.modalService.open(ModalComponent);
			modal.componentInstance.body = this.translateService.instant('job_seeker.redirect_to_all_jobs_message');
			modal.result.then(
				() => {
					this.redirectToAllJobsPage();
				},
				() => {},
			);
		} else {
			this.redirectToAllJobsPage();
		}
	}

	redirectToAllJobsPage(): void {
		this.router.navigate(['/jobs']);
	}

	back(): void {
		this.registrationStepFormGroup.setControl('sections', new FormArray([]));
		this.getRegistrationFormData(this.formActionTypes.back);
	}
}
