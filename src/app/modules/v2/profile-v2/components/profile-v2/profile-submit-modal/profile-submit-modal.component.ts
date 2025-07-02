import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormStep, Schema } from '@shared/models/registration-form.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { isNotNullable } from '@shared/utilities/object';
@Component({
	selector: 'hyr-profile-submit-modal',
	templateUrl: './profile-submit-modal.component.html',
	styleUrls: ['./profile-submit-modal.component.scss'],
})
export class ProfileSubmitModalComponent implements OnInit {
	@Input() schema!: Schema;
	@Input() fields!: Omit<Profile, 'tags'> & { tags: string[] };
	@Input() allFieldsArray?: DynamicInput[] = [];
	@Output() submitButtonClicked = new EventEmitter();
	modalSchema!: ModalWrapper;
	isLoading = false;
	sectionFormArray = new FormArray([]);
	RegistrationFormStep!: RegistrationFormStep;
	websiteSettings!: WebsiteSettings;

	ngOnInit(): void {
		this.RegistrationFormStep = {
			order: 0,
			steps_count: 0,
			sections: [this.schema],
		};
		this.modalSchema = {
			submitLabel: 'others.submit',
			size: '',
			type: 'submit',
			isSubmitButtonDisabled: false,
			isSubmitButtonShown: true,
			isCloseButtonShown: true,
			title: this.schema.modalTitle || this.schema?.title,
			closeLabel: 'others.cancel',
			scrollable: !['tags', 'customSection']?.includes(this.schema?.apiCallKey),
		};
	}
	mergePreDefinedCompositeFields(
		field: { [key: string]: any },
		allFieldsArray?: (DynamicInput & { sectionKey?: string })[],
	): void {
		if (field.type !== 'composite' || !allFieldsArray?.length) {
			return;
		}

		const customFieldsPreDefined: Record<string, DynamicInput> = {};

		allFieldsArray.forEach(allField => {
			if (allField.sectionKey === field.key && allField.pre_defined) {
				customFieldsPreDefined[allField.key] = allField;
			}
		});

		const targetCompositeValue = field?.[field.key]?.[0];
		if (targetCompositeValue) {
			field[field.key][0] = {
				...targetCompositeValue,
				...customFieldsPreDefined,
			};
		}
	}

	submitSection(): void {
		this.isLoading = true;
		let formattedResponse = {};
		this.sectionFormArray.markAllAsTouched();
		this.sectionFormArray.getRawValue()[0].fields.forEach((field: { [key in string]: any }) => {
			if (this.schema.apiCallKey === 'customSection') {
				this.mergePreDefinedCompositeFields(field, this.allFieldsArray);
				formattedResponse = { ...field };
				// this an example of data we are handling
				// {
				//     "id": "66a79ab76e34c227a2f99b1d",
				//     "key": "training_courses__professional_certificates1",
				//     "type": "composite",
				//     "training_courses__professional_certificates1": [
				//         DynamicInput
				//     ]
				// }
				if (Array.isArray(field[field.key])) {
					field[field.key].forEach((subField: DynamicInput) => {
						Object.keys(subField).forEach((subFieldKey: string) => {
							if (subField[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
								subField[subFieldKey][subFieldKey] = yearMonthDay(subField[subFieldKey][subFieldKey]);
							}
						});
					});
				}
				if (field.type === 'date' && isNotNullable(field?.[field.key])) {
					formattedResponse[field.key] = yearMonthDay(field?.[field.key]);
				}
			} else if (field.type === 'composite') {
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
		this.submitButtonClicked.emit({ formattedResponse, apiCallKey: this.schema.apiCallKey });
	}
}
