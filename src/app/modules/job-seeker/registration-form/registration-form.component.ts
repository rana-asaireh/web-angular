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
import { yearMonthDay } from '@shared/utilities/dates';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { COMPOSITE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';

@Component({
	selector: 'hyr-registration-form',
	templateUrl: './registration-form.component.html',
	styleUrls: ['./registration-form.component.scss'],
})
export class RegistrationFormComponent implements OnInit {
	profileData!: Profile;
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

	constructor(
		private registrationFormService: RegistrationFormService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.getRegistrationFormData();
		const userData = this.currentUserService.getUserData();
		if (!userData.user.registration_form?.dynamic_registration_form) {
			this.router.navigate(['/job-seeker/complete-registration']);
		}
	}

	navigateToProfile(): void {
		this.router.navigate(['/job-seeker/profile']);
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.websiteSettings = settings;
		});
	}
	getRegistrationFormData(actionType: string = this.formActionTypes.next): any {
		this.registrationFormService.getRegistrationFormData().subscribe((data: Profile) => {
			if (!data.completed) {
				this.activeStepNumber =
					actionType === this.formActionTypes.back ? --this.activeStepNumber : data.complete_step;
				this.getRegistrationFormStep(this.activeStepNumber, data);
				// delay enable submit buttons until stabilize reg form data
				setTimeout(() => {
					this.isSubmitDisabled = false;
				}, 2000);
			} else {
				this.navigateToProfile();
			}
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
						// console.log(field)
						if (field?.label === 'Skills' && field?.children) {
							field.children[1].type = 'dropdown_list';
							field.children[1].config = { hideTopLabel: true, enum: true, isFlat: true };
							field.children[0].config = { hideTopLabel: true, isFlat: true };
							field.isCard = true;
						}
					});
					// TODO: enhancements and connect with backend
					// console.log(section)
					// if (section.title === 'Skills ' && section.fields?.[0].children?.[1].type) {
					// 	section.fields[0].children[1].type = 'dropdown_list';
					// 	section.fields[0].children[1].config = { hideTopLabel: true, enum: true,isFlat:true };
					// 	section.fields[0].children[0].config = { hideTopLabel: true,isFlat:true };
					// 	section.fields[0].isCard = true;
					// }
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
		const formValues = this.registrationStepFormGroup.getRawValue();

		// format all dates to strings and dropdown list in multiple case
		formValues.sections.forEach((section: RegistrationFormSection) => {
			section.fields.forEach((field: any) => {
				if (
					field.type === INPUT_BUILDER_TYPES.DATE ||
					field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST ||
					field.type === COMPOSITE
				) {
					if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && Array.isArray(field[field.key])) {
						field[field.key].forEach((option: any, index: number) => {
							field[field.key][index] = option.label ? option.label : option;
						});
					} else if (Array.isArray(field[field.key])) {
						field[field.key].forEach((subField: any) => {
							if (subField) {
								Object.keys(subField).forEach((subFieldKey: string) => {
									if (subField[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
										subField[subFieldKey][subFieldKey] = yearMonthDay(
											subField[subFieldKey][subFieldKey],
										);
									} else if (
										subField[subFieldKey].type === INPUT_BUILDER_TYPES.DROPDOWN_LIST &&
										Array.isArray(subField[subFieldKey][subFieldKey])
									) {
										subField[subFieldKey][subFieldKey]?.forEach((option: any, index: number) => {
											subField[subFieldKey][subFieldKey][index] = option.label
												? option.label
												: option;
										});
									}
								});
							}
						});
					} else {
						Object.keys(field).forEach((fieldKey: string) => {
							field[fieldKey] = yearMonthDay(field[fieldKey]);
						});
					}
				}
			});
		});

		this.registrationFormService.submitRegistrationFormStep(formValues).subscribe(
			(data: Profile) => {
				if (!data.completed) {
					this.activeStepNumber = data.complete_step;
					this.registrationStepFormGroup.setControl('sections', new FormArray([]));
					this.getRegistrationFormData();
				} else {
					const userData = this.currentUserService.getUserData();
					userData.user.completed = data.completed;
					this.currentUserService.setUserData(userData, true);
					this.navigateToProfile();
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
		this.isSubmitDisabled = true;
		this.registrationStepFormGroup.setControl('sections', new FormArray([]));
		this.getRegistrationFormData(this.formActionTypes.back);
	}
}
