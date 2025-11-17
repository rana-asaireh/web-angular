import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { JobSeeker, UploadedByAgency } from '@shared/models/applicant';
import { WorkExperience } from '@shared/models/work-experience.model';

@Component({
	selector: 'hyr-profile-general-info-card',
	templateUrl: './profile-general-info-card.component.html',
	styleUrls: ['./profile-general-info-card.component.scss'],
})
export class ProfileGeneralInfoCardComponent implements OnChanges {
	@Input() applicantData!: JobSeeker;
	@Input() currentLanguage!: string;
	@Input() showJobTitle = true;
	@Input() canShowCv = false;
	@Input() uploadedByAgency: UploadedByAgency | undefined;
	currentCompany!: WorkExperience;

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.applicantData) {
			this.currentCompany = this.getCurrentCompany();
		}
	}

	getCurrentCompany(): any {
		const currentCompany = this.applicantData?.work_experiences?.find(company => {
			return company.currently_working;
		});

		// if there is currently working company
		if (currentCompany) {
			return currentCompany;
		}
		// if no currently working company then select first one as default
		else if (this.applicantData?.work_experiences?.length) {
			return this.applicantData?.work_experiences[0];
		}

		// or return no company
		return {};
	}
}
