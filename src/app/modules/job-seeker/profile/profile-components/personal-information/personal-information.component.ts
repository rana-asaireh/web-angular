import { PersonalInformationModalComponent } from './personal-information-modal/personal-information-modal.component';
import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-personal-information',
	templateUrl: './personal-information.component.html',
	styleUrls: ['./personal-information.component.scss'],
})
export class PersonalInformationComponent extends ProfileBaseComponent {
	schema = {
		nationality: { existed: false, type: 'dropdown' },
		marital_status: { existed: false, type: 'dropdown' },
		date_of_birth: { existed: false, type: 'age', label: 'age' },
		gender: { existed: false, type: 'dropdown' },
		residency_id: { existed: false, type: 'text' },
		visa_status: { existed: false, type: 'dropdown' },
		driving_license: { existed: false, type: 'boolean' },
		languages: { existed: false, type: 'languages' },
	};
	openModal(): void {
		super.openModal(PersonalInformationModalComponent, 'personal_information');
	}
}
