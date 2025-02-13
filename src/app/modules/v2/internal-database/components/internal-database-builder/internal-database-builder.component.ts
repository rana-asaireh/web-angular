import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { InternalDatabaseService } from '@modules/admin/internal-database/service/internal-database.service';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { RegistrationForm, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';

@Component({
	selector: 'hyr-internal-database-builder',
	templateUrl: './internal-database-builder.component.html',
	styleUrls: ['./internal-database-builder.component.scss'],
})
export class InternalDatabaseBuilderComponent implements OnInit {
	isEditMode = false;
	careerFairEvent?: CareerFairEvent;
	registrationForm!: RegistrationForm;
	websiteSettings!: WebsiteSettings;
	jobSeekerInternalDatabaseData: any;
	jobseekerId = '';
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
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private profileService: ProfileService,
		private registrationFormService: RegistrationFormService,
		private internalDatabaseService: InternalDatabaseService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.jobseekerId = this.route.snapshot.paramMap.get('id') || '';

		this.loadInternalDatabaseForm();
		this.loadJobSeekerInternalDatabaseData();
	}

	loadInternalDatabaseForm(): void {
		this.registrationFormService.getInternalDatabaseForm().subscribe(registrationForm => {
			this.registrationForm = registrationForm;
			this.registrationForm.steps.forEach((step: RegistrationFormStep) => {
				this.registrationStepFormGroup.patchValue({
					id: step._id,
				});
			});
		});
	}

	loadJobSeekerInternalDatabaseData(): void {
		this.internalDatabaseService.getInternalDatabaseFields(this.jobseekerId).subscribe(internalDatabaseData => {
			this.jobSeekerInternalDatabaseData = internalDatabaseData;
		});
	}

	saveProfile(): void {
		this.registrationStepFormGroup.markAllAsTouched();
		if (this.registrationStepFormGroup.valid) {
			this.profileService
				.careerFairEventSignup(
					this.careerFairEvent?._id || '',
					this.registrationFormService.formatRegistraionFormData(this.registrationStepFormGroup.value),
				)
				.subscribe((msg: { message: string }) => {
					this.registrationResultMessage = msg.message;
				});
		}
	}

	updateInternalDatabaseFields(): void {
		this.registrationStepFormGroup.markAllAsTouched();

		this.isSubmitDisabled = true;
		this.internalDatabaseService
			.updateInternalDatabaseFields(
				this.jobseekerId,
				this.registrationFormService.formatRegistraionFormData(this.registrationStepFormGroup.value),
			)
			.subscribe(() => {
				this.toastService.showToastMessage({ message: 'internal_database.employee_updated_successfully' });
				this.isSubmitDisabled = true;
			});
	}
}
