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
		sector_experience: { existed: false, type: 'dropdown' },
		functional_area: { existed: false, type: 'dropdown' },
		years_of_experience: { existed: false, type: 'text' },
		experience_level: { existed: false, type: 'dropdown' },
		highest_education: { existed: false, type: 'dropdown' },
		current_job_type: { existed: false, type: 'dropdown' },
		last_month_salary: { existed: false, type: 'text' },
		expected_monthly_salary: { existed: false, type: 'text' },
		notice_period: { existed: false, type: 'text' },
	};

	openModal(): void {
		super.openModal(ProfessionalInformationModalComponent, 'professional_information');
	}
}
