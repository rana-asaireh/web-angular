import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant, JobSeeker } from '@shared/models/applicant';
import { WorkExperience } from '@shared/models/work-experience.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
@Component({
	selector: 'hyr-applicant-main-info',
	templateUrl: './applicant-main-info.component.html',
	styleUrls: ['./applicant-main-info.component.scss'],
})
export class ApplicantMainInfoComponent implements OnInit {
	constructor(private currentUserService: CurrentUserService, public translateService: TranslateService) {}

	@Input() jobSeekerData!: JobSeeker;
	@Input() applicationData!: Applicant;
	@Input() applicationDate = new Date();
	@Input() enableShowProfileButton = false;
	applicantAvatar = '';
	currentCompany!: WorkExperience;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;

	ngOnInit(): void {
		if (this.jobSeekerData.profile_picture) {
			this.applicantAvatar = apiPaths.files.getFile.replace(
				'{file_key}',
				encodeURIComponent(this.jobSeekerData.profile_picture),
			);
		}
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			translateDropDownField(this.jobSeekerData.current_city_of_residence);
			translateDropDownField(this.jobSeekerData.current_country_of_residence);
		}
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

	openProfile(): void {
		window.open(`admin/talent-acquisition/candidate-search/profile/${this.jobSeekerData?._id}`);
	}
}
