import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { employerRegistrationFromStepsScheme } from './employerRegistrationFromScheme';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { formatStepSectionsFormToApiData } from '@shared/utilities/employer';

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
	stepsCount = 2;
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
	employerRegistrationFromStepsScheme = employerRegistrationFromStepsScheme;
	filledData = {};
	isSuccessfullyRegistered = false;

	constructor(
		public websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.registrationFormStep = this.employerRegistrationFromStepsScheme[0];
		this.formSections = this.employerRegistrationFromStepsScheme[0].sections;
		this.getWebsiteSettings();
	}

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.websiteSettings = settings;
		});
	}

	back(): void {
		if (this.activeStepNumber === 0) {
			this.router.navigateByUrl(`/auth`);
			return;
		}
		this.activeStepNumber = this.activeStepNumber - 1;
		this.registrationFormStep = employerRegistrationFromStepsScheme[this.activeStepNumber];
		this.formSections = employerRegistrationFromStepsScheme[this.activeStepNumber].sections;
		this.registrationStepFormGroup.setControl('sections', new FormArray([]));
	}

	submit(): void {
		this.isSubmitDisabled = true;
		this.sectionsFormArray.markAllAsTouched();
		this.filledData = {
			...this.filledData,
			...formatStepSectionsFormToApiData({ registrationStepFormGroup: this.registrationStepFormGroup }),
		};
		this.profileData = {
			...this.profileData,
			...this.filledData,
			mother_company_location: null,
		};
		this.authService
			.signupEmployer({
				step: this.activeStepNumber + 1,
				...this.profileData,
			})
			.subscribe(
				() => {
					if (this.activeStepNumber === 1) {
						this.isSuccessfullyRegistered = true;
						return;
					}
					this.registrationStepFormGroup.setControl('sections', new FormArray([]));
					this.activeStepNumber = this.activeStepNumber + 1;
					this.registrationFormStep = employerRegistrationFromStepsScheme[this.activeStepNumber];
					this.formSections = this.employerRegistrationFromStepsScheme[this.activeStepNumber].sections;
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
