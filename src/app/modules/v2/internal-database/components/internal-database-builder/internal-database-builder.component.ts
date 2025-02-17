import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InternalDatabaseService } from '@modules/admin/internal-database/service/internal-database.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { CareerFairEvent } from '@shared/models/career-fair-event.model';
import { RegistrationForm, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { combineLatest } from 'rxjs';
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
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private registrationFormService: RegistrationFormService,
		private internalDatabaseService: InternalDatabaseService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.assignValuesFromUrlPath();

		this.loadInternalDatabaseFormAndData();
	}

	assignValuesFromUrlPath(): void {
		this.jobseekerId = this.route.snapshot.paramMap.get('id') || '';
		this.isEditMode = this.router.url.includes('edit');
	}

	loadInternalDatabaseFormAndData(): void {
		combineLatest([
			this.registrationFormService.getInternalDatabaseForm(),
			this.internalDatabaseService.getInternalDatabaseFields(this.jobseekerId),
		]).subscribe(([registrationForm, internalDatabaseData]) => {
			this.registrationForm = registrationForm;
			this.jobSeekerInternalDatabaseData = internalDatabaseData;
			this.registrationForm.steps.forEach((step: RegistrationFormStep) => {
				this.registrationStepFormGroup.patchValue({
					id: step._id,
				});
			});
		});
	}

	updateInternalDatabaseFields(): void {
		this.registrationStepFormGroup.markAllAsTouched();

		this.isSubmitDisabled = true;
		this.internalDatabaseService
			.updateInternalDatabaseFields(
				this.jobseekerId,
				this.registrationFormService.formatRegistraionFormData(this.registrationStepFormGroup.value),
			)
			.subscribe(
				() => {
					this.toastService.showToastMessage({ message: 'internal_database.employee_updated_successfully' });
					this.isSubmitDisabled = false;
					this.navigatedToCandidateSearch();
				},
				() => {
					this.isSubmitDisabled = false;
				},
			);
	}

	navigatedToCandidateSearch(): void {
		setTimeout(() => {
			this.router.navigate(['admin/talent-acquisition/candidate-search'], {
				queryParams: this.route.snapshot.queryParams,
			});
		}, REDIRECT_AFTER_TIME);
	}
}
