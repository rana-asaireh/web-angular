import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { Profile } from '@shared/models/profile.model';
import { RegistrationForm, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CareerFairEventsService } from '@v2/career-fair/services/career-fair-events.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { RegistrationFormService } from '../../job-seeker/registration-form/services/registration-form.service';
import { RecaptchaService } from '@modules/auth/recaptcha.service';

@Component({
	selector: 'hyr-career-fair-event-registration',
	templateUrl: './career-fair-event-registration.component.html',
	styleUrls: ['./career-fair-event-registration.component.scss'],
})
export class CareerFairEventRegistrationComponent implements OnInit {
	careerFairEvent?: CareerFairEvent;
	registrationForm!: RegistrationForm;
	websiteSettings!: WebsiteSettings;
	profileData!: Profile;
	isSubmitDisabled = false;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	registrationResultMessage = '';

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	constructor(
		private careerFairEventsService: CareerFairEventsService,
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private profileService: ProfileService,
		private registrationFormService: RegistrationFormService,
		private racaptchaService: RecaptchaService,
	) {}

	ngOnInit(): void {
		this.racaptchaService.loadScript();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const id = this.route.snapshot.paramMap.get('id');
		if (id) {
			this.loadCareerFairRegistrationForm(id);
		}
	}

	loadCareerFairRegistrationForm(id: string): void {
		this.careerFairEventsService.getForm(id).subscribe(
			(data: CareerFairEvent) => {
				this.registrationResultMessage = '';
				this.careerFairEvent = data;
				if (data.registration_form) {
					this.registrationForm = data.registration_form;
					this.registrationForm.steps.forEach((step: RegistrationFormStep) => {
						this.registrationStepFormGroup.patchValue({
							id: step._id,
						});
					});
				}
			},
			(error: HttpErrorResponse) => {
				this.registrationResultMessage = error?.error?.message ? error?.error?.message : 'others.api_error';
			},
		);
	}

	saveProfile(): void {
		this.registrationStepFormGroup.markAllAsTouched();
		if (this.registrationStepFormGroup.valid) {
			this.isSubmitDisabled = true;
			this.profileService
				.careerFairEventSignup(
					this.careerFairEvent?._id || '',
					this.registrationFormService.formatRegistraionFormData(this.registrationStepFormGroup.value),
				)
				.subscribe({
					next: (msg: { message: string }) => {
						this.registrationResultMessage = msg.message;
					},
					error: () => {
						this.isSubmitDisabled = false;
					},
				});
		}
	}
}
