import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { RegistrationForm, RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { combineLatest } from 'rxjs';
import { RegistrationFormService } from 'src/app/modules/job-seeker/registration-form/services/registration-form.service';
import { InternalDataHubService } from '../../services/internal-data-hub.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-internal-data-hub-builder',
	templateUrl: './internal-data-hub-builder.component.html',
	styleUrls: ['./internal-data-hub-builder.component.scss'],
})
export class InternalDataHubBuilderComponent implements OnInit {
	isEditMode = false;
	registrationForm!: RegistrationForm;
	websiteSettings!: WebsiteSettings;
	jobSeekerInternalDataHubData!: any;
	jobseekerId = '';
	isSubmitDisabled = false;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private registrationFormService: RegistrationFormService,
		private internalDataHubService: InternalDataHubService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.assignValuesFromUrlPath();

		this.loadInternalDatabaseFormAndData();
	}

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	assignValuesFromUrlPath(): void {
		this.jobseekerId = this.route.snapshot.paramMap.get('id') || '';
		this.isEditMode = this.router.url.includes('edit');
	}

	loadInternalDatabaseFormAndData(): void {
		combineLatest([
			this.registrationFormService.getInternalDataHubForm(),
			this.internalDataHubService.getInternalDataHubFields({ id: this.jobseekerId }),
		]).subscribe(([registrationForm, internalDataHubValues]) => {
			this.registrationForm = registrationForm;
			this.jobSeekerInternalDataHubData = internalDataHubValues;
			this.internalDataHubService.handleMultipleDropdownListValue({ registrationForm, internalDataHubValues });

			this.registrationForm.steps.forEach((step: RegistrationFormStep) => {
				this.registrationStepFormGroup.patchValue({
					id: step._id,
				});
			});
		});
	}

	updateInternalDatabaseFields(): void {
		this.registrationStepFormGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (!this.registrationStepFormGroup.valid) {
			return;
		}
		this.isSubmitDisabled = true;
		this.internalDataHubService
			.updateInternalDatabaseFields({
				id: this.jobseekerId,
				payload: this.registrationFormService.formatRegistraionFormData(this.registrationStepFormGroup.value),
			})
			.subscribe(
				() => {
					this.toastService.showToastMessage({ message: 'internal_database.employee_updated_successfully' });
					this.isSubmitDisabled = false;
					this.navigateToCandidateSearch();
				},
				() => {
					this.isSubmitDisabled = false;
				},
			);
	}

	navigateToCandidateSearch(): void {
		setTimeout(() => {
			this.router.navigate(['admin/talent-acquisition/candidate-search'], {
				queryParams: this.route.snapshot.queryParams,
			});
		}, REDIRECT_AFTER_TIME);
	}
}
