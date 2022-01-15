import { upperCase } from '@shared/utilities/string';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Component, Input, OnInit } from '@angular/core';
import { RegistrationFormSection } from '@shared/models/registration-form.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EditCustomProfileSectionModalComponent } from './edit-custom-profile-section-modal/edit-custom-profile-section-modal.component';
import { Profile } from '@shared/models/profile.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { COMPOSITE } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-profile-custom-fields',
	templateUrl: './profile-custom-fields.component.html',
	styleUrls: ['./profile-custom-fields.component.scss'],
})
export class ProfileCustomFieldsComponent implements OnInit {
	@Input() customSections: RegistrationFormSection[] = [];
	@Input() profileData!: Profile;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	@Input() sectionsFormArray: FormArray = new FormArray([]);
	registrationFormStep: any;
	composite = COMPOSITE;
	@Input() activeFieldIndex = -1;
	constructor(public modalService: NgbModal, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.registrationFormStep = {
			sections: this.customSections,
		};
	}

	getFieldValue(value: any, fieldType: string): any {
		if (value._id) {
			const lang = this.currentUserService.getCurrentLanguage();
			return value.translations?.[upperCase(lang)].job_seeker;
		} else if (fieldType === COMPOSITE) {
			// TODO:: loop on all fields
			return value;
		} else {
			return value;
		}
	}

	editCustomField(
		section: RegistrationFormSection,
		sectionIndex: number,
		fieldIndex: number,
		field: DynamicInput,
	): void {
		const inputConfigModalReference = this.modalService.open(EditCustomProfileSectionModalComponent, {
			size: field.type === COMPOSITE ? 'xl' : 'lg',
			centered: true,
			backdrop: 'static',
		});

		inputConfigModalReference.componentInstance.customSections = this.customSections;
		inputConfigModalReference.componentInstance.sectionsFormArray = this.sectionsFormArray;
		inputConfigModalReference.componentInstance.section = section;
		inputConfigModalReference.componentInstance.sectionIndex = sectionIndex;
		inputConfigModalReference.componentInstance.profileData = this.profileData;
		inputConfigModalReference.componentInstance.fieldToEdit = field;
		inputConfigModalReference.componentInstance.activeFieldIndex = fieldIndex;
		inputConfigModalReference.result.then(
			() => {
				// TODO:: check why phone in compo not editable
				// TODO:: format the date
				// TODO:: show the image if the field is image
				// this.profileData['custom_44'] = 'test update value'
				// console.log(this.profileData);
				// this.profileData = {...this.profileData};
			},
			() => {},
		);
	}
}
