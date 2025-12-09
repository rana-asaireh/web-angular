import { Component, Input, OnInit } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-internal-applicant-card',
	templateUrl: './internal-applicant-card.component.html',
	styleUrls: ['./internal-applicant-card.component.scss'],
})
export class InternalApplicantCardComponent implements OnInit {
	@Input() applicantData!: JobSeeker;

	currentUserLanguage = '';
	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}
}
