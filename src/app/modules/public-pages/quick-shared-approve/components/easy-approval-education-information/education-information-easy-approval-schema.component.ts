import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray } from '@angular/forms';
import { ProfileSchemaService } from '@modules/v2/profile-v2/schemas/profile-schema.service';
import { JobSeeker } from '@shared/models/applicant';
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
	RegistrationFormStep!: RegistrationFormStep;
	sectionFormArray = new FormArray([]);
	websiteSettings!: WebsiteSettings;

	constructor(private profileSchemaService: ProfileSchemaService) {}

	ngOnInit(): void {
		this.initializeRegistrationFormStep();
	}

	initializeRegistrationFormStep(): void {
		this.RegistrationFormStep = {
			order: 0,
			steps_count: 0,
			sections: [this.educationInformationEasyApprovalSchema],
		};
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
					formattedResponse[index] = { ...this.fields.education_information[index] };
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
