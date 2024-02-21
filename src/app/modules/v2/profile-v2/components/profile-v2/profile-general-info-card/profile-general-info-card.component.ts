import { Component, Input } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';

@Component({
	selector: 'hyr-profile-general-info-card',
	templateUrl: './profile-general-info-card.component.html',
	styleUrls: ['./profile-general-info-card.component.scss'],
})
export class ProfileGeneralInfoCardComponent {
	@Input() applicantData!: JobSeeker;
	@Input() currentLanguage!: string;
	@Input() showJobTitle = true;
}
