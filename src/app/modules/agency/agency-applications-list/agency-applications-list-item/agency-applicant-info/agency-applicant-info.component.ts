import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-agency-applicant-info',
	templateUrl: './agency-applicant-info.component.html',
	styleUrls: ['./agency-applicant-info.component.scss'],
})
export class AgencyApplicantInfoComponent implements OnInit {
	@Input() applicant!: Applicant;
	applicantAvatar = '';

	constructor() {}

	ngOnInit(): void {
		this.applicantAvatar = apiPaths.files.getFile.replace('{file_key}', this.applicant.jobseeker.profile_picture);
	}
}
