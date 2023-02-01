import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Schema } from '@shared/models/registration-form.model';
// import { ProfileService } from 'src/app/modules/job-seeker/profile/services/profile.service';
@Component({
	selector: 'hyr-profile-info-modal',
	templateUrl: './profile-info-modal.component.html',
	styleUrls: ['./profile-info-modal.component.scss'],
})
export class ProfileInfoModalComponent implements OnInit {
	modalSchema!: ModalWrapper;
	sectionFormArray = new FormArray([]);
	constructor() {}

	ngOnInit(): void {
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
	websiteSettings: any;
	log(): void {
		console.log(this.schema);
		// console.log(this.fields?.[this.schema?.section]);
		console.log(this.sectionFormArray.getRawValue());
		const formattedResponse = {};
		this.sectionFormArray.getRawValue()[0].fields.forEach((field: DynamicInput) => {
			if (field.type === 'composite') {
				if (field?.[field?.key]?.length) {
					field?.[field?.key]?.forEach((subChild: any) => {
						Object.entries(subChild)?.forEach(([key, value]: [string, any]) => {
							if (!formattedResponse[field.key]) {
								formattedResponse[field.key] = [{}];
							}
							formattedResponse[field.key][0][key] = value?.[key];
						});
					});
				}
			} else {
				formattedResponse[field.key] = field?.[field.key];
			}
		});
		console.log(formattedResponse);
		this.schema.apiCall(formattedResponse);
	}
}
