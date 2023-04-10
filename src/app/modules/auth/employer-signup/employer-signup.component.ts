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

	constructor(public websiteSettingsService: WebsiteSettingsService, private authService: AuthService) {}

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
		const data = {};
		formValues.sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: any) => {
				if (field.type === COMPOSITE) {
					field[field.key].forEach((subField: any) => {
						if (subField) {
							Object.keys(subField).forEach((subFieldKey: string) => {
								if (subField[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
									data[subFieldKey] = yearMonthDay(subField[subFieldKey][subFieldKey]);
								} else {
									data[subFieldKey] = subField[subFieldKey][subFieldKey];
								}
							});
						}
					});
				}
				if (field.type === INPUT_BUILDER_TYPES.DATE) {
					data[field.key] = yearMonthDay(field[field.key]);
				} else {
					data[field.key] = field[field.key];
				}
			});
		});

		this.filledData = {
			...this.filledData,
			...data,
			profile_picture: '63d7e7ea82',
			cover_picture: '37a6efe',
			company_size: '642e75328cc72cb909182efb',
		};

		this.authService
			.signupEmployer({
				step: this.activeStepNumber + 1,
				...this.filledData,
			})
			.subscribe(
				(resp: any) => {
					this.registrationStepFormGroup.setControl('sections', new FormArray([]));
					this.activeStepNumber = this.activeStepNumber + 1;
					this.registrationFormStep = steps[this.activeStepNumber];
					this.formSections = this.steps[this.activeStepNumber].sections;

					console.log(resp, 'ssucccc');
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
