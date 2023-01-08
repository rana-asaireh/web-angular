import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { RegistrationForm, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CareerFairEventsService } from '../../admin/career-fair-events/services/career-fair-events.service';
import { ProfileService } from '../../job-seeker/profile/services/profile.service';

@Component({
	selector: 'hyr-career-fair-event-registration',
	templateUrl: './career-fair-event-registration.component.html',
	styleUrls: ['./career-fair-event-registration.component.scss'],
})
export class CareerFairEventRegistrationComponent implements OnInit {
	careerFairEvent?: CareerFairEvent;
	registrationForm!: RegistrationForm;
	websiteSettings!: WebsiteSettings;
	profileData: any = {};
	isSubmitDisabled = false;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	message = '';

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	constructor(
		private careerFairEventsService: CareerFairEventsService,
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private profileService: ProfileService,
	) {}

	ngOnInit(): void {
		this.loadWebsiteSettings();
		this.loadData();
	}

	loadData(): void {
		const id = this.route.snapshot.paramMap.get('id');
		if (id) {
			this.careerFairEventsService.getForm(id).subscribe(
				(data: CareerFairEvent) => {
					this.message = '';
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
					this.message = error?.error?.message
						? 'career_fair_events.' + error?.error?.message
						: 'Error occurred';
				},
			);
		}
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
		});
	}

	saveProfile(): void {
		this.registrationStepFormGroup.markAllAsTouched();
		if (this.registrationStepFormGroup.valid) {
			this.profileService
				.eventSignup(this.careerFairEvent?._id || '', this.registrationStepFormGroup.value)
				.subscribe((msg: { message: string }) => {
					console.log('Success!');
					this.message = msg.message;
				});
		}
	}
}
