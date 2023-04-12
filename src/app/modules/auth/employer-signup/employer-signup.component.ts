import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { steps } from './employer';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { COMPOSITE } from '@shared/constants/general';
import { yearMonthDay } from '@shared/utilities/dates';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-employer-signup',
	templateUrl: './employer-signup.component.html',
	styleUrls: ['./employer-signup.component.scss'],
})
export class EmployerSignupComponent implements OnInit {
	websiteSettings!: WebsiteSettings;
	profileData: Profile | {} = {};
	registrationFormStep: RegistrationFormStep | undefined;
	formSections: RegistrationFormSection[] = [];
	stepsCount = 3;
	activeStepNumber = 0;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	isSubmitDisabled = false;
	formActionTypes = {
		next: 'next',
		back: 'back',
	};
	steps = steps;
	filledData = {};

	constructor(
		public websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.registrationFormStep = this.steps[0];
		this.formSections = this.steps[0].sections;
		this.getWebsiteSettings();
	}

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.websiteSettings = settings;
		});
	}

	back(): void {
		if (this.activeStepNumber === 0) {
			this.router.navigateByUrl(`/auth`);
			return;
		}
		this.activeStepNumber = this.activeStepNumber - 1;
		this.registrationFormStep = steps[this.activeStepNumber];
		this.registrationStepFormGroup.setControl('sections', new FormArray([]));
		this.getRegistrationFormData(this.formActionTypes.back);
	}

	getRegistrationFormData(actionType: string = this.formActionTypes.next): any {
		console.log(actionType);
		// this.registrationFormService.getRegistrationFormData().subscribe((data: Profile) => {
		// 	if (!data.completed) {
		// 		this.activeStepNumber =
		// 			actionType === this.formActionTypes.back ? --this.activeStepNumber : data.complete_step;
		// 		this.getRegistrationFormStep(this.activeStepNumber, data);
		// 		// delay enable submit buttons until stabilize reg form data
		// 		setTimeout(() => {
		// 			this.isSubmitDisabled = false;
		// 		}, 2000);
		// 	} else {
		// 		this.navigateToProfile();
		// 	}
		// });
	}

	submit(): void {
		this.isSubmitDisabled = true;
		this.sectionsFormArray.markAllAsTouched();
		const formValues = this.registrationStepFormGroup.getRawValue();
		const stepData = {};
		formValues.sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: any) => {
				if (field.type === COMPOSITE) {
					field[field.key].forEach((subField: any) => {
						if (subField) {
							Object.keys(subField).forEach((subFieldKey: string) => {
								if (subField[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
									stepData[subFieldKey] = yearMonthDay(subField[subFieldKey][subFieldKey]);
								} else {
									stepData[subFieldKey] = subField[subFieldKey][subFieldKey];
								}
							});
						}
					});
				}
				if (field.type === INPUT_BUILDER_TYPES.DATE) {
					stepData[field.key] = yearMonthDay(field[field.key]);
				} else {
					stepData[field.key] = field[field.key];
				}
			});
		});

		this.filledData = {
			...this.filledData,
			...stepData,
		};
		this.authService
			.signupEmployer({
				step: this.activeStepNumber + 1,
				...this.filledData,
			})
			.subscribe(
				() => {
					if (this.activeStepNumber === 2) {
						this.router.navigateByUrl(`/auth`);
						return;
					}
					this.registrationStepFormGroup.setControl('sections', new FormArray([]));
					this.activeStepNumber = this.activeStepNumber + 1;
					this.registrationFormStep = steps[this.activeStepNumber];
					this.formSections = this.steps[this.activeStepNumber].sections;
					this.isSubmitDisabled = false;
				},
				() => {
					this.isSubmitDisabled = false;
				},
			);
	}
	uploadStarted(): void {
		this.isSubmitDisabled = true;
	}

	uploadEnded(): void {
		this.isSubmitDisabled = false;
	}
}
