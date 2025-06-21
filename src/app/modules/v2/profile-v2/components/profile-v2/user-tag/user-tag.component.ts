import { Component, Input } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { EMPLOYEE_REFERRAL } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-user-tag',
	templateUrl: './user-tag.component.html',
	styleUrls: ['./user-tag.component.scss'],
})
export class UserTagComponent {
	@Input() profile?: JobSeeker | Profile;
	@Input() multiEmployerEnabled = false;
	EMPLOYEE_REFERRAL = EMPLOYEE_REFERRAL;
}
