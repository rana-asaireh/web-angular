import { PersonalInformationModalComponent } from './personal-information-modal/personal-information-modal.component';
import { ProfileBaseComponent } from '../profile-base/profile-base.component';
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
		languages: { existed: false, type: 'dropdown' },
		// TODO: add based on website settings
		second_email: { existed: false, type: 'text' },
		middle_name: { existed: false, type: 'text' },
		home_address: { existed: false, type: 'text' },
		second_nationality: { existed: false, type: 'dropdown' },
		home_number: { existed: false, type: 'text' },
		national_security_id: { existed: false, type: 'text' },
		joining_date: { existed: false, type: 'date' },
	};
	openModal(): void {
		super.openModal(PersonalInformationModalComponent, 'personal_information');
	}
}
