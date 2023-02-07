import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Schema } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { yearMonthDay } from '@shared/utilities/dates';
@Component({
	selector: 'hyr-profile-info-modal',
	templateUrl: './profile-info-modal.component.html',
	styleUrls: ['./profile-info-modal.component.scss'],
})
export class ProfileInfoModalComponent implements OnInit {
	modalSchema!: ModalWrapper;
	isLoading = false;
	sectionFormArray = new FormArray([]);
	constructor() {}

	ngOnInit(): void {
		console.log();
		this.RegistrationFormStep = {
			order: 0,
			steps_count: 0,
			sections: [this.schema],
		};
		this.modalSchema = {
			submitLabel: 'others.save_changes',
			size: '',
			type: 'submit',
			isSubmitButtonDisabled: false,
			isSubmitButtonShown: true,
			isCloseButtonShown: true,
			title: this.schema?.title,
		};
	}
	@Input() schema!: Schema;
	@Input() fields: any;
	formGroup = new FormGroup({});
	RegistrationFormStep: any;
	websiteSettings!: WebsiteSettings;
	submitSection(): void {
		//TODO:: Fix loading behavior when error is being intercepted
		//this.isLoading=true;
		const formattedResponse = {};
		this.sectionFormArray.getRawValue()[0].fields.forEach((field: DynamicInput) => {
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
							if (value.type === 'date') {
								formattedResponse[field.key][index][key] = yearMonthDay(value?.[key]);
							} else {
								formattedResponse[field.key][index][key] = value?.[key];
							}
						});
					});
				}
			} else {
				if (field.type === 'date') {
					formattedResponse[field.key] = yearMonthDay(field?.[field.key]);
				} else {
					formattedResponse[field.key] = field?.[field.key];
				}
			}
		});
		this.schema.apiCall(formattedResponse);
	}
}
