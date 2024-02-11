import { Component, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { employerRegistrationFromStepsSchema } from '../../auth/employer-signup/employerRegistrationFromSchema';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { User } from '@shared/models/user.model';
import { MultiEmployerService } from '@v2/multi-Employer/service/multi-employer.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Profile } from '@shared/models/profile.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { formatStepSectionsFormToApiData } from '@shared/utilities/employer';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-update-profile',
	templateUrl: './update-profile.component.html',
	styleUrls: ['./update-profile.component.scss'],
})
export class UpdateEmployerProfileComponent implements OnInit {
	inputs: { [key in string]: DynamicInput } = {};
	formGroup: FormGroup = new FormGroup({});
	userData!: User;
	websiteSettings!: WebsiteSettings;
	profileData: Profile | {} = {};
	isLoading = false;
	registrationFormStep: RegistrationFormStep | undefined;
	formSections: RegistrationFormSection[] = [];
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	section!: RegistrationFormSection;

	constructor(
		private currentUserService: CurrentUserService,
		private multiEmployerService: MultiEmployerService,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.formatInputs();
		this.fillFormData();
	}

	get sectionsFormArray(): FormArray {
		return this.registrationStepFormGroup.controls.sections as FormArray;
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(settings => {
			this.websiteSettings = settings;
		});
	}

	fillFormData(): void {
		this.userData = this.currentUserService.getUserData()?.user;
		const employerCompany = this.userData?.employer_info?.employer_company;
		this.profileData = {
			...this.userData?.employer_info,
			...employerCompany,
			...this.userData,
			company_size: employerCompany?.size,
			company_sector: employerCompany?.sector,
			company_type: employerCompany?.type,
			company_city: employerCompany?.city,
			company_country: employerCompany?.country,
			company_classification: employerCompany?.classification,
			company_name: employerCompany?.name,
			company_email: employerCompany?.email,
		};
	}

	formatInputs(): void {
		employerRegistrationFromStepsSchema.forEach((step: RegistrationFormStep | any) => {
			step.sections.forEach((section: RegistrationFormSection) => {
				section.fields.forEach((field: DynamicInput) => {
					if (['password', 'password_confirmation'].includes(field.key)) {
						return;
					}
					if (field.key === 'email') {
						field.config = {
							...field.config,
							isReadOnly: true,
						};
					}
					this.inputs[field.key] = field;
				});
			});
		});

		this.section = {
			fields: Object.values(this.inputs),
		};

		this.registrationFormStep = {
			sections: [this.section],
			order: 1,
			steps_count: 0,
		};
	}

	onUpdate(): void {
		this.isLoading = true;
		this.sectionsFormArray.markAllAsTouched();
		this.profileData = {
			...this.profileData,
			...formatStepSectionsFormToApiData({ registrationStepFormGroup: this.registrationStepFormGroup }),
		};

		this.multiEmployerService
			.updateEmployer({
				employerId: this.userData._id,
				profileData: formatStepSectionsFormToApiData({
					registrationStepFormGroup: this.registrationStepFormGroup,
				}),
			})
			.subscribe(
				newData => {
					this.currentUserService.setUserData(
						{
							...this.currentUserService.getUserData(),
							user: { ...this.currentUserService.getUserData().user, ...newData },
						},
						true,
					);
					this.toastService.show(
						this.translateService.instant('multi_employer.profile_updated_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	uploadStarted(): void {
		this.isLoading = true;
	}

	uploadEnded(): void {
		this.isLoading = false;
	}
}
