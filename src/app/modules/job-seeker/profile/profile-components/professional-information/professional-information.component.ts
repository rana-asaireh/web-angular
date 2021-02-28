import { ProfessionalInformationModalComponent } from './professional-information-modal/professional-information-modal.component';
import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';

@Component({
	selector: 'hyr-professional-information',
	templateUrl: './professional-information.component.html',
	styleUrls: ['./professional-information.component.scss'],
})
export class ProfessionalInformationComponent extends ProfileBaseComponent {
	schema = {
		sector_experience: { existed: false, type: 'text' },
		functional_area: { existed: false, type: 'text' },
		years_of_experience: { existed: false, type: 'text' },
		experience_level: { existed: false, type: 'text' },
		highest_education: { existed: false, type: 'text' },
		job_by_title: { existed: false, type: 'text' },
		last_month_salary: { existed: false, type: 'text' },
		expected_monthly_salary: { existed: false, type: 'text' },
		notice_period: { existed: false, type: 'text' },
		professional_information: {
			fields: [
				{ name: 'sector_experience' },
				{ name: 'functional_area' },
				{ name: 'years_of_experience' },
				{ name: 'experience_level' },
				{ name: 'highest_education' },
				{ name: 'job_by_title' },
				{ name: 'last_month_salary' },
				{ name: 'expected_monthly_salary' },
				{ name: 'notice_period' },
			],
		},
	};

	get currentFields(): any[] {
		return this.schema.professional_information.fields;
	}

	openModal(): void {
		super.openModal(ProfessionalInformationModalComponent, 'professional_information', this.currentFields);
	}
}
