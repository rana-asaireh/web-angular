import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray } from '@angular/forms';
import { educationInformationEasyApprovalSchema } from '@shared/constants/easy-approval';
import { JobSeeker } from '@shared/models/applicant';
import { RegistrationFormStep } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-easy-approval-education-information',
	templateUrl: './easy-approval-education-information.component.html',
	styleUrls: ['./easy-approval-education-information.component.scss'],
})
export class EasyApprovalEducationInformationComponent implements OnInit {
	@Input() fields!: JobSeeker;
	@Input() isLoading!: boolean;
	@Output() updateEducationInformationSubmitted = new EventEmitter<any>();
	educationInformationEasyApprovalSchema = educationInformationEasyApprovalSchema;
	RegistrationFormStep!: RegistrationFormStep;
	sectionFormArray = new FormArray([]);
	websiteSettings!: WebsiteSettings;

	constructor() {}

	ngOnInit(): void {
		this.RegistrationFormStep = {
			order: 0,
			steps_count: 0,
			sections: [this.educationInformationEasyApprovalSchema],
		};
	}

	submit(): void {
		this.isLoading = true;
		const formattedResponse = {};
		this.sectionFormArray.markAllAsTouched();
		this.sectionFormArray.getRawValue()[0].fields.forEach((field: { [key in string]: any }) => {
			if (field.type === 'composite') {
				if (field?.[field?.key]?.length) {
					field?.[field?.key]?.forEach((subChild: any, index: number) => {
						Object.entries(subChild)?.forEach(([key, value]: [string, any]) => {
							if (!formattedResponse[field.key]) {
								formattedResponse[field.key] = [];
							}
							if (!formattedResponse[field.key][index]) {
								formattedResponse[field.key][index] = {};
							}
							if (!isNotNullable(value?.[key])) {
								return;
							}
							if (value.type === 'date') {
								formattedResponse[field.key][index][key] = yearMonthDay(value?.[key]);
							} else {
								formattedResponse[field.key][index][key] = value?.[key];
							}
						});
					});
				}
			} else {
				if (!isNotNullable(field?.[field.key])) {
					return;
				}
				if (field.type === 'date') {
					formattedResponse[field.key] = yearMonthDay(field?.[field.key]);
				} else {
					formattedResponse[field.key] = field?.[field.key];
				}
			}
		});
		this.updateEducationInformationSubmitted.emit({ formattedResponse });
	}
}
