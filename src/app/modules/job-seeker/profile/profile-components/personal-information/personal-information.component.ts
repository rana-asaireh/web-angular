import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-personal-information',
	templateUrl: './personal-information.component.html',
	styleUrls: ['./personal-information.component.scss'],
})
export class PersonalInformationComponent extends ProfileBaseComponent {
	schema = {
		nationality: { existed: false, type: 'text' },
		marital_status: { existed: false, type: 'text' },
		gender: { existed: false, type: 'text' },
		visa_status: { existed: false, type: 'text' },
		driving_license: { existed: false, type: 'text' },
		languages: { existed: false, type: 'languages' },
		date_of_birth: { existed: false, type: 'age', label: 'age' },
		iqama_id: { existed: false, type: 'text' },
	};
}
