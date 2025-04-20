import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray } from '@angular/forms';
import { RecaptchaService } from '@modules/auth/recaptcha.service';
import { ProfileSchemaService } from '@modules/v2/profile-v2/schemas/profile-schema.service';
import { COMPOSITE } from '@shared/constants/inputs';
import { JobSeeker } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EducationInformation } from '@shared/models/profile.model';
import { RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-education-information-easy-approval-schema',
	templateUrl: './education-information-easy-approval-schema.component.html',
	styleUrls: ['./education-information-easy-approval-schema.component.scss'],
})
export class EducationInformationEasyApprovalSchemaComponent implements OnInit {
	@Input() fields!: JobSeeker;
	@Input() isLoading!: boolean;
	@Output() updateEducationInformationSubmitted = new EventEmitter();
	educationInformationEasyApprovalSchema = this.profileSchemaService.getEducationInformationSchema();
	registrationFormStep!: RegistrationFormStep;
	sectionFormArray = new FormArray([]);
	websiteSettings!: WebsiteSettings;

	constructor(private profileSchemaService: ProfileSchemaService, private recaptchaService: RecaptchaService) {}

	ngOnInit(): void {
		this.recaptchaService.loadScript();
		this.initializeRegistrationFormStep();
	}

	initializeRegistrationFormStep(): void {
		this.applyRegistrationFormDependenciesAndCustomFields();
		this.registrationFormStep = {
			order: 0,
			steps_count: 0,
			sections: [this.educationInformationEasyApprovalSchema],
		};
	}

	applyRegistrationFormDependenciesAndCustomFields(): void {
		if (this.educationInformationEasyApprovalSchema.fields[0].children) {
			const educationInformation = this.getEducationInformationFromRegistrationForm();
			const customInputs = educationInformation?.children?.filter(child => !child.pre_defined) || [];
			if (educationInformation) {
				this.applyDependenciesFromRegistrationForm({ educationInformation });
			}
			this.educationInformationEasyApprovalSchema.fields[0].children = [
				...this.educationInformationEasyApprovalSchema.fields[0].children,
				...customInputs,
			];
		}
	}

	getEducationInformationFromRegistrationForm(): DynamicInput | undefined {
		for (const step of this.fields.registration_form.steps) {
			for (const section of step.sections) {
				for (const field of section.fields) {
					if (field.key === 'education_information' && field.type === COMPOSITE) {
						return field;
					}
				}
			}
		}
		return undefined;
	}

	applyDependenciesFromRegistrationForm({ educationInformation }: { educationInformation: DynamicInput }): void {
		this.educationInformationEasyApprovalSchema?.fields[0]?.children?.forEach((childFromSchema: DynamicInput) => {
			const inputFieldFromRegistrationForm = educationInformation?.children?.find(
				childFromRegistrationForm => childFromSchema.key === childFromRegistrationForm.key,
			);
			if (inputFieldFromRegistrationForm) {
				childFromSchema.dependency = inputFieldFromRegistrationForm.dependency || [];
				childFromSchema._id = inputFieldFromRegistrationForm._id;
			}
		});
	}

	submit(): void {
		this.isLoading = true;
		this.sectionFormArray.markAllAsTouched();
		const formattedResponse = this.formatPayloadResponse();
		this.updateEducationInformationSubmitted.emit({ education_information: formattedResponse });
	}

	formatPayloadResponse(): EducationInformation[] {
		let formattedResponse: any[] = [];
		this.sectionFormArray.getRawValue()[0].fields.forEach((field: { [key in string]: any }) => {
			if (field?.[field?.key]?.length) {
				field?.[field?.key]?.forEach((subChild: any, index: number) => {
					Object.entries(subChild)?.forEach(([key, value]: [string, any]) => {
						if (!formattedResponse) {
							formattedResponse = [];
						}
						if (!formattedResponse[index]) {
							formattedResponse[index] = {};
						}
						if (!isNotNullable(value?.[key])) {
							return;
						}
						if (value.type === 'date') {
							formattedResponse[index][key] = yearMonthDay(value?.[key]);
						} else {
							formattedResponse[index][key] = value?.[key];
						}
					});
				});
			}
		});
		return formattedResponse;
	}
}
