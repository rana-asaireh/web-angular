import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-personal-information',
	templateUrl: './personal-information.component.html',
	styleUrls: ['./personal-information.component.scss'],
})
export class PersonalInformationComponent extends ProfileBaseComponent {
	schema = {
		nationality: false,
		marital_status: false,
		gender: false,
		visa_status: false,
		driving_license: false,
		languages: false,
	};

	constructor() {
		super();
	}
}
