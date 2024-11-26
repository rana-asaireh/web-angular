import { Component, OnInit } from '@angular/core';
import { RegistrationFormService } from './services/registration-form.service';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Profile } from '@shared/models/profile.model';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { AuthService } from '../../auth/auth.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { QueueCvPopulatingMessageContent } from '@shared/models/socket.model';
import { CanComponentDeactivate } from '@shared/guards/can-deactivate-guard.guard';
import { BrowsingService } from '@shared/services/browsing.service';

@Component({
	selector: 'hyr-registration-form',
	templateUrl: './registration-form.component.html',
	styleUrls: ['./registration-form.component.scss'],
})
export class RegistrationFormComponent implements OnInit, CanComponentDeactivate {
	profileData!: Profile;
	steps: RegistrationFormStep[] = [];
	registrationFormStep: RegistrationFormStep | undefined;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	formSections!: RegistrationFormSection[];
	stepsCount = 0;
	activeStepNumber = 1;
	isSubmitDisabled = false;
	formActionTypes = {
		next: 'next',
		back: 'back',
	};
	websiteSettings: any;
	isAutomaticParsingCvEnabled = false;
	isFillManuallyTypeSelected = false;
	completeStep = 0;
	isLoading = true;
	isProfileAiParsed = false;
	jobseekerId = '';
	isPopulatingCv = false;

	constructor(
		private registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		public browsingService: BrowsingService,
		private authService: AuthService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isAutomaticParsingCvEnabled = this.websiteSettings.automatic_parsing_cv_enabled;
		this.getRegistrationFormData();
		this.getRegistrationFormSteps();
		this.getCurrentUserData();
	}

	getCurrentUserData(): void {
		const { user } = this.currentUserService.getUserData();
		this.jobseekerId = user._id;
		if (!user.registration_form?.dynamic_registration_form) {
			this.router.navigate(['/job-seeker/complete-registration']);
		}
	}

	setIsPopulatingCvValue({ value }: { value: boolean }): void {
		this.isPopulatingCv = value;
	}

	onCompleteRegistration(): void {
		const registrationRedirectRoute = this.authService.getRedirectUrlAfterRegistration();
		if (registrationRedirectRoute) {
			this.authService.removeRedirectUrlAfterRegistration();
			this.router.navigateByUrl(registrationRedirectRoute).then(isNavigationSuccessful => {
				if (!isNavigationSuccessful) {
					this.navigateToProfile();
				}
			});
		} else {
			this.navigateToProfile();
		}
	}

	setIsFillManuallyTypeSelectedValue({ value }: { value: boolean }): void {
		this.isFillManuallyTypeSelected = value;
	}

	populatingCvActionCompleted({
		queueCvPopulatingMessageContent,
	}: {
		queueCvPopulatingMessageContent: QueueCvPopulatingMessageContent;
	}): void {
		const currentUserData = this.currentUserService.getUserData();
		currentUserData.user = { ...currentUserData.user, ...queueCvPopulatingMessageContent.jobseeker };
		this.currentUserService.setUserData(currentUserData, true);
		location.reload();
	}

	navigateToProfile(): void {
		this.router.navigate(['/job-seeker/profile']);
	}
	getRegistrationFormData(actionType: string = this.formActionTypes.next): any {
		this.registrationFormService.getRegistrationFormData().subscribe(
			(data: Profile) => {
				if (!data.completed) {
					this.completeStep = data.complete_step;
					this.isProfileAiParsed = !!data?.is_profile_ai_parsed;
					this.activeStepNumber =
						actionType === this.formActionTypes.back ? --this.activeStepNumber : data.complete_step;
					this.getRegistrationFormStep(this.activeStepNumber, data);
					// delay enable submit buttons until stabilize reg form data
					setTimeout(() => {
						this.isSubmitDisabled = false;
					}, 2000);
				} else {
					this.onCompleteRegistration();
				}
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	getRegistrationFormSteps(): void {
		this.registrationFormService.getRegistrationFormSteps().subscribe((steps: RegistrationFormStep[]) => {
			this.steps = steps;
		});
	}

	getRegistrationFormStep(activeStep: number = 1, data: Profile): any {
		this.registrationFormService
			.getRegistrationFormStep(activeStep + 1)
			.subscribe((stepData: RegistrationFormStep) => {
				stepData.sections.forEach((section: RegistrationFormSection) => {
					section.fields.forEach((field: DynamicInput) => {
						if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && field.multiple && data[field.key]) {
							data[field.key] = data[field.key].map((option: DropdownItem) => option?._id || option);
						}
					});
				});

				this.profileData = data;
				this.registrationFormStep = stepData;
				this.stepsCount = stepData.steps_count;
				this.registrationStepFormGroup.patchValue({ id: stepData._id });
				// this.renderStepSectionsForm(stepData.sections);
				this.formSections = [...stepData.sections];
			});
	}

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	submit(): void {
		this.sectionsFormArray.markAllAsTouched();
		this.isSubmitDisabled = true;
		const formValues = this.registrationFormService.formatRegistraionFormData(
			this.registrationStepFormGroup.getRawValue(),
		);
		this.registrationFormService.submitRegistrationFormStep(formValues).subscribe(
			(data: Profile) => {
				if (!data.completed) {
					this.activeStepNumber = data.complete_step;
					this.registrationStepFormGroup.setControl('sections', new FormArray([]));
					this.getRegistrationFormData();
				} else {
					const userData = this.currentUserService.getUserData();
					userData.user.completed = data.completed;
					userData.user.full_name = data.full_name;
					userData.user.first_name = data.first_name;
					userData.user.middle_name = data.middle_name ?? '';
					userData.user.last_name = data.last_name;
					this.currentUserService.setUserData(userData, true);
					this.onCompleteRegistration();
				}
			},
			() => {
				this.isSubmitDisabled = false;
			},
		);
	}

	onViewAllJobsClick(): void {
		if (this.sectionsFormArray?.dirty) {
			const modal = this.modalService.open(ModalComponent);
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

	uploadStarted(): void {
		this.isSubmitDisabled = true;
	}

	uploadEnded(): void {
		this.isSubmitDisabled = false;
	}

	redirectToAllJobsPage(): void {
		this.router.navigate(['/jobs']);
	}

	back(): void {
		if (this.completeStep === 0) {
			this.setIsFillManuallyTypeSelectedValue({ value: false });
			return;
		}
		this.isSubmitDisabled = true;
		this.registrationStepFormGroup.setControl('sections', new FormArray([]));
		this.getRegistrationFormData(this.formActionTypes.back);
	}

	async canDeactivate(): Promise<boolean> {
		return this.browsingService.checkCanDeactivate({ isCanDeactivate: !this.isPopulatingCv });
	}
}
