import { DynamicInput } from '@shared/models/dynamic-input.model';
import { RegistrationFormSection } from '@shared/models/registration-form.model';
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Profile } from '@shared/models/profile.model';
import { FormArray } from '@angular/forms';
import { ProfileService } from '../../../services/profile.service';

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

	registrationFormStep: any;
	constructor(public activeModal: NgbActiveModal, private profileService: ProfileService) {}

	ngOnInit(): void {
		this.registrationFormStep = {
			sections: this.customSections,
		};
		console.log(this.sectionsFormArray);
	}

	submitField(): void {
		this.profileService
			.updateCustomField(this.sectionsFormArray.value[this.sectionIndex].fields[this.activeFieldIndex])
			.subscribe(() => {
				this.activeModal.close(this.sectionsFormArray);
			});
	}
}
