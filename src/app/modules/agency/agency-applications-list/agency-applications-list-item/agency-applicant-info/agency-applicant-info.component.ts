import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { JobSeeker } from '@shared/models/applicant';
import { WorkExperience } from '@shared/models/work-experience.model';

@Component({
	selector: 'hyr-agency-applicant-info',
	templateUrl: './agency-applicant-info.component.html',
	styleUrls: ['./agency-applicant-info.component.scss'],
})
export class AgencyApplicantInfoComponent implements OnInit {
	constructor() {}

	@Input() jobSeekerData!: JobSeeker;
	@Input() applicationDate = new Date();
	applicantAvatar = '';
	currentCompany!: WorkExperience;

	ngOnInit(): void {
		this.applicantAvatar = apiPaths.files.getFile.replace('{file_key}', this.jobSeekerData.profile_picture);
		this.currentCompany = this.getCurrentCompany();
	}

	getCurrentCompany(): any {
		const currentCompany = this.jobSeekerData?.work_experiences.find((company: any) => {
			return company.curently_working;
		});

		// if there is currently working company
		if (currentCompany) {
			return currentCompany;
		}
		// if no currently working comany then select first one as default
		else if (this.jobSeekerData?.work_experiences.length) {
			return this.jobSeekerData?.work_experiences[0];
		}

		// or return no company
		return {};
	}
}
