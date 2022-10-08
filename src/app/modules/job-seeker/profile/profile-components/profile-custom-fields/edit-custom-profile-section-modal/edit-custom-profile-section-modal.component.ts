import { DynamicInput } from '@shared/models/dynamic-input.model';
import { RegistrationFormSection, RegistrationFormStep } from '@shared/models/registration-form.model';
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Profile } from '@shared/models/profile.model';
import { FormArray } from '@angular/forms';
import { ProfileService } from '../../../services/profile.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-edit-custom-profile-section-modal',
	templateUrl: './edit-custom-profile-section-modal.component.html',
	styleUrls: ['./edit-custom-profile-section-modal.component.scss'],
})
export class EditCustomProfileSectionModalComponent implements OnInit {
	@Input() customSections!: RegistrationFormSection[];
	@Input() section!: RegistrationFormSection;
	@Input() sectionIndex!: number;
	@Input() activeFieldIndex = -1;
	@Input() profileData!: Profile;
	@Input() fieldToEdit!: DynamicInput;
	@Input() sectionsFormArray: FormArray = new FormArray([]);
	registrationFormStep!: RegistrationFormStep;
	constructor(public activeModal: NgbActiveModal, private profileService: ProfileService) {}
	isButtonDisabled = false;
	modalSchema: ModalWrapper = {
		title: 'fields_list.' + this.fieldToEdit.label,
		submitLabel: 'others.update',
		type: 'submit',
		submitDisabled: false,
	};

	ngOnInit(): void {
		this.registrationFormStep = {
			...this.registrationFormStep,
			sections: this.customSections,
		};
	}

	submitField(): void {
		this.isButtonDisabled = true;
		const fieldData = this.sectionsFormArray.getRawValue()[this.sectionIndex].fields[this.activeFieldIndex];
		// format dates
		if (Array.isArray(fieldData[fieldData.key])) {
			fieldData[fieldData.key].forEach((field: any) => {
				Object.keys(field).forEach((subFieldKey: string) => {
					if (field[subFieldKey].type === INPUT_BUILDER_TYPES.DATE) {
						field[subFieldKey][subFieldKey] = yearMonthDay(field[subFieldKey][subFieldKey]);
					}
				});
			});
		} else if (fieldData.type === INPUT_BUILDER_TYPES.DATE) {
			fieldData[fieldData.key] = yearMonthDay(fieldData[fieldData.key]);
		}

		this.profileService.updateCustomField(fieldData).subscribe(
			(data: any) => {
				this.isButtonDisabled = false;
				this.activeModal.close({
					data,
					key: this.sectionsFormArray.getRawValue()[this.sectionIndex].fields[this.activeFieldIndex]?.key,
				});
			},
			() => {
				this.isButtonDisabled = false;
			},
		);
	}
}
