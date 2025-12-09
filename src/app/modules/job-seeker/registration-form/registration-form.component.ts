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
import { ToastService } from '@shared/services/toast/toast.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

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
		draft: 'draft',
	};
	websiteSettings: any;
	isAutomaticParsingCvEnabled = false;
	isFillManuallyTypeSelected = false;
	completeStep = 0;
	isLoading = true;
	isProfileAiParsed = false;
	jobseekerId = '';
	isPopulatingCv = false;
	isDraftRegistration = false;

	constructor(
		private registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private toastService: ToastService,
		public browsingService: BrowsingService,
		private inputsGeneratorService: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isAutomaticParsingCvEnabled = this.websiteSettings.automatic_parsing_cv_enabled;
		this.getRegistrationFormData({});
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

	setIsPopulatingCvValue({ value }: { value: boolean }): void {
		this.isPopulatingCv = value;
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
		this.currentUserService.setUserData(currentUserData, true, true, true, () => location.reload());
	}

	navigateToProfile(): void {
		this.router.navigate(['/job-seeker/profile']);
	}

	getRegistrationFormData({ actionType }: { actionType?: string }): void {
		this.registrationFormService.getRegistrationFormData().subscribe(
			(data: Profile) => {
				if (!data.completed) {
					this.completeStep = data.complete_step;
					this.isProfileAiParsed = !!data?.is_profile_ai_parsed;
					const registrationData = this.processRegistrationData({ data, actionType });

					this.getRegistrationFormStep(this.activeStepNumber, registrationData);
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
	calculateActiveStepNumber({
		currentStep,
		completeStep,
		actionType,
		firstDraft,
	}: {
		currentStep: number;
		completeStep: number;
		firstDraft?: number;
		actionType?: string;
	}): number {
		const { back, draft, next } = this.formActionTypes;
		switch (actionType) {
			case back:
				return currentStep - 1;
			case next:
				return currentStep + 1;
			case draft:
				return currentStep;
			default:
				return firstDraft && firstDraft >= 0 ? firstDraft - 1 : completeStep;
		}
	}

	processRegistrationData({ data, actionType }: { data: Profile; actionType?: string }): Profile {
		const hasDraft = data?.draft_registration && data?.draft_registration?.length > 0;
		const firstDraft = hasDraft ? data?.draft_registration?.[0].step_index : undefined;
		this.activeStepNumber = this.calculateActiveStepNumber({
			actionType,
			firstDraft,
			currentStep: this.activeStepNumber,
			completeStep: data.complete_step,
		});
		const registrationDraft = hasDraft
			? data?.draft_registration?.find(({ step_index }) => step_index - 1 === this.activeStepNumber)
			: null;
		this.isDraftRegistration = !!registrationDraft;
		const profileData = {
			...data?.ai_parsed_data,
			...data,
		};
		return Object.assign(
			{},
			profileData,
			registrationDraft?.draft,
			registrationDraft?.draft?.custom_fields,
		) as Profile;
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
				this.prepareFormSections();
			});
	}

	prepareFormSections(): void {
		const allSections = this.combinePreviousAndCurrentStepSections();
		allSections.push(...(this.registrationFormStep?.sections || []));
		this.assignValuesToFields({ sections: allSections });
		this.formSections = allSections;
	}

	combinePreviousAndCurrentStepSections(): RegistrationFormSection[] {
		return this.profileData.registration_form?.steps
			.slice(0, this.profileData.complete_step)
			.reduce<RegistrationFormSection[]>((steps, step) => {
				return steps.concat(step.sections);
			}, []);
	}

	assignValuesToFields({ sections }: { sections: RegistrationFormSection[] }): void {
		sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: DynamicInput) => {
				const dynamicInputValue = this.inputsGeneratorService.getDynamicInputValue(
					this.profileData[field.key],
					field,
				);
				field.value = field.answer = dynamicInputValue;
				if (field.children?.length) {
					this.assignValuesToCompositeFields({ compositeField: field });
				}
			});
		});
	}

	assignValuesToCompositeFields({ compositeField }: { compositeField: DynamicInput }): void {
		(compositeField?.children || []).forEach((field: DynamicInput) => {
			const value = this.inputsGeneratorService.getDynamicInputValue(this.profileData[field.key], field);
			field.value = field.answer = value;
		});
	}

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	submit({ isDraft = false }: { isDraft?: boolean }): void {
		this.isSubmitDisabled = true;
		const formValues = this.registrationFormService.formatRegistraionFormData(
			this.registrationStepFormGroup.getRawValue(),
		);
		if (isDraft) {
			this.registrationStepFormGroup.markAsPristine();
			this.registrationStepFormGroup.markAsUntouched();
		} else {
			this.sectionsFormArray.markAllAsTouched();
		}
		this.registrationFormService.submitRegistrationFormStep({ ...formValues, is_draft: isDraft }).subscribe(
			(data: Profile) => {
				if (!data.completed) {
					if (isDraft) {
						this.toastService.show(
							this.translateService.instant(
								'job_seeker.progress_saved_return_anytime_complete_registration',
							),
							{
								classname: 'bg-success text-light',
							},
						);
						this.isDraftRegistration = true;
						this.isSubmitDisabled = false;
					} else {
						this.activeStepNumber =
							data.complete_step > this.activeStepNumber ? this.activeStepNumber : data.complete_step;
						this.registrationStepFormGroup.setControl('sections', new FormArray([]));
						this.getRegistrationFormData({ actionType: this.formActionTypes.next });
					}
				} else {
					const userData = this.currentUserService.getUserData();
					userData.user.completed = data.completed;
					userData.user.full_name = data.full_name;
					userData.user.first_name = data.first_name;
					userData.user.middle_name = data.middle_name ?? '';
					userData.user.last_name = data.last_name;
					this.currentUserService.setUserData(userData, true, false, true, () =>
						this.onCompleteRegistration(),
					);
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
		this.getRegistrationFormData({ actionType: this.formActionTypes.back });
	}

	async canDeactivate(): Promise<boolean> {
		return this.browsingService.checkCanDeactivate({ isCanDeactivate: !this.isPopulatingCv });
	}
	get shouldShowFillTypeSelection(): boolean {
		return (
			this.isAutomaticParsingCvEnabled &&
			!this.isFillManuallyTypeSelected &&
			this.completeStep === 0 &&
			!this.isDraftRegistration &&
			!this.isProfileAiParsed
		);
	}

	get shouldShowRegistrationFormContent(): boolean {
		return this.isAutomaticParsingCvEnabled
			? this.isFillManuallyTypeSelected ||
					this.completeStep > 0 ||
					this.isProfileAiParsed ||
					this.isDraftRegistration
			: !!this.stepsCount;
	}

	get shouldShowBackButton(): boolean {
		return (
			!!this.activeStepNumber ||
			(this.isAutomaticParsingCvEnabled &&
				this.completeStep === 0 &&
				!this.isDraftRegistration &&
				!this.isProfileAiParsed)
		);
	}
}
