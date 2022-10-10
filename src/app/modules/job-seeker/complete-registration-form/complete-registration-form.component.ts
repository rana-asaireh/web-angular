import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CompleteRegistrationFormService } from './services/complete-registration-form.service';
import { Step } from '@shared/models/wizard-step.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { HighestEducation } from '@shared/models/profile.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-complete-registration-form',
	templateUrl: './complete-registration-form.component.html',
	styleUrls: ['./complete-registration-form.component.scss'],
})
export class CompleteRegistrationFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	numberOfSteps = 0;
	stepSections = [] as any;
	wizardSteps: Step[] = [];
	activeStep = 0;
	sectionFormData: any;
	selectedHighestEducation!: HighestEducation;
	fields = [{ first_name: '' }, { last_name: '' }, { birth_date: '' }];
	websiteSettings!: WebsiteSettings;
	isNextButtonDisabled = false;
	isNextButtonEnableDelay = 2000;
	constructor(
		private completeRegistrationFormService: CompleteRegistrationFormService,
		private localStorageService: LocalStorageService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.activeStep = this.currentUserService.getCompleteRegistrationStep();
		// activate next step to already completed one
		this.getFormValues();
		this.getWebsiteSettings();

		const userData = this.currentUserService.getUserData();
		if (!userData?.user?.registration_form?._id) {
			this.redirectToSelectRegistrationForm();
		}

		if (userData.user.registration_form?.dynamic_registration_form) {
			this.router.navigate(['/job-seeker']);
		}
	}

	redirectToSelectRegistrationForm(): void {
		this.router.navigate(['/job-seeker/registration-forms-list']);
	}

	getFormValues(): any {
		this.completeRegistrationFormService.getFormValues(this.activeStep).subscribe(data => {
			if (!this.numberOfSteps) {
				this.numberOfSteps = data.sectionSchema.numberOfSteps;
				this.wizardGenerator(this.numberOfSteps);
				this.activeStep = this.currentUserService.getCompleteRegistrationStep();
				this.activateStep({ index: this.currentUserService.getCompleteRegistrationStep() });
			}
			this.stepSections = data.sectionSchema.sections;
			this.sectionFormData = data.stepSectionsValues;
		});
	}

	// generate top wizard based on schema
	wizardGenerator(stepsNumber: number): void {
		for (let i = 0; i < stepsNumber; i++) {
			this.wizardSteps.push({ isDisabled: true, isActive: i === 0 });
		}
	}

	activateStep(event: any): void {
		for (let i = 0; i < this.numberOfSteps; i++) {
			if (i <= event.index) {
				if (i === event.index) {
					this.activeStep = i;
				}
				this.wizardSteps[i].isActive = true;
			} else {
				this.wizardSteps[i].isActive = false;
			}
		}

		this.formGroup.markAsUntouched();
		this.getFormValues();
		setTimeout(() => {
			this.isNextButtonDisabled = false;
		}, this.isNextButtonEnableDelay);
	}

	back(): void {
		this.isNextButtonDisabled = true;
		this.activateStep({
			index: --this.activeStep,
		});
	}

	onSubmit(): void {
		this.isNextButtonDisabled = true;
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		this.completeRegistrationFormService
			.update(
				this.completeRegistrationFormService.generatePayload(
					this.stepSections,
					this.formGroup.getRawValue(),
					this.activeStep,
				),
			)
			.subscribe(
				() => {
					const userData = this.currentUserService.getUserData();

					// increase the current complete step if its not activated already
					if (this.activeStep >= userData.user.complete_step) {
						userData.user.complete_step = userData.user.complete_step + 1;
					}

					if (this.activeStep + 1 !== this.numberOfSteps) {
						this.activateStep({ index: ++this.activeStep });
						this.currentUserService.setUserData(userData, true);
					} else {
						userData.user.completed = true;

						if (this.localStorageService.getLocalStorageItem('userData')) {
							this.currentUserService.setUserData(userData, true);
						} else {
							this.currentUserService.setUserData(userData, false);
						}
						this.router.navigate(['/job-seeker/profile']);
					}
				},
				() => {
					this.isNextButtonDisabled = false;
				},
			);
	}

	updateSelectedHighestEducation(selectedHighestEducation: any): void {
		this.selectedHighestEducation = selectedHighestEducation;
	}

	onViewAllJobsClick(): void {
		if (this.formGroup?.dirty) {
			const modal = this.modalService.open(ModalComponent, { centered: true });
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
	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}
}
