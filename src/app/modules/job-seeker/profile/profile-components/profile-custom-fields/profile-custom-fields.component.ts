import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Component, Input, OnInit } from '@angular/core';
import { RegistrationFormSection } from '@shared/models/registration-form.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EditCustomProfileSectionModalComponent } from './edit-custom-profile-section-modal/edit-custom-profile-section-modal.component';
import { Profile } from '@shared/models/profile.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { COMPOSITE } from '@shared/constants';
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
	lang = '';
	constructor(public modalService: NgbModal) {}

	ngOnInit(): void {
		this.registrationFormStep = {
			sections: this.customSections,
		};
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
			(updatedField: any) => {
				this.profileData[updatedField.key] = updatedField.data;
			},
			() => {},
		);
	}
}
