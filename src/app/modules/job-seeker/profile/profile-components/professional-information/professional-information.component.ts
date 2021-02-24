import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-professional-information',
	templateUrl: './professional-information.component.html',
	styleUrls: ['./professional-information.component.scss'],
})
export class ProfessionalInformationComponent extends ProfileBaseComponent {
	schema = {
		sector_experience: false,
		functional_area: false,
		years_of_experience: false,
		experience_level: false,
		highest_education: false,
		job_by_title: false,
		last_month_salary: false,
		expected_monthly_salary: false,
	};
	constructor() {
		super();
	}
}
