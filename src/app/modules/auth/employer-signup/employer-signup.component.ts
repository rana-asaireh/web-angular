import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { employerRegistrationFromStepsSchema } from './employerRegistrationFromSchema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { formatStepSectionsFormToApiData } from '@shared/utilities/employer';
import { environment } from 'src/environments/environment';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { RecaptchaService } from '../recaptcha.service';

@Component({
	selector: 'hyr-employer-signup',
	templateUrl: './employer-signup.component.html',
	styleUrls: ['./employer-signup.component.scss'],
})
export class EmployerSignupComponent implements OnInit, OnDestroy {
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
	employerRegistrationFromStepsSchema = employerRegistrationFromStepsSchema;
	filledData = {};
	isSuccessfullyRegistered = false;

	constructor(
		public websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private router: Router,
		private recaptchaService: RecaptchaService,
	) {}

	ngOnInit(): void {
		this.recaptchaService.loadScript().then();
		this.registrationFormStep = this.employerRegistrationFromStepsSchema[0];
		this.formSections = this.employerRegistrationFromStepsSchema[0].sections;
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	back(): void {
		if (this.activeStepNumber === 0) {
			this.router.navigateByUrl(`/auth`);
			return;
		}
		this.activeStepNumber = this.activeStepNumber - 1;
		this.registrationFormStep = employerRegistrationFromStepsSchema[this.activeStepNumber];
		this.formSections = employerRegistrationFromStepsSchema[this.activeStepNumber].sections;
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
		grecaptcha.enterprise.ready(() => {
			grecaptcha.enterprise.execute(environment.recaptchaSiteKey, { action: 'SIGNUP' }).then((token: string) => {
				this.authService
					.signupEmployer({
						step: this.activeStepNumber + 1,
						...objectWithoutNullableDataV2(this.profileData),
						token,
					})
					.subscribe(
						() => {
							if (this.activeStepNumber === 1) {
								this.isSuccessfullyRegistered = true;
								return;
							}
							this.registrationStepFormGroup.setControl('sections', new FormArray([]));
							this.activeStepNumber = this.activeStepNumber + 1;
							this.registrationFormStep = employerRegistrationFromStepsSchema[this.activeStepNumber];
							this.formSections = this.employerRegistrationFromStepsSchema[
								this.activeStepNumber
							].sections;
							this.isSubmitDisabled = false;
						},
						() => {
							this.isSubmitDisabled = false;
						},
					);
			});
		});
	}

	uploadStarted(): void {
		this.isSubmitDisabled = true;
	}

	uploadEnded(): void {
		this.isSubmitDisabled = false;
	}

	ngOnDestroy(): void {
		this.recaptchaService.removeRecaptchaScript();
	}
}
