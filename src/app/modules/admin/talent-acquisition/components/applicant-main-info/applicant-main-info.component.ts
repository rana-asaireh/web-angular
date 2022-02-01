import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { DEFAULT_USER_LOGO_CLASS, LANGUAGE } from '@shared/constants';
import { JobSeeker } from '@shared/models/applicant';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WorkExperience } from '@shared/models/work-experience.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
@Component({
	selector: 'hyr-applicant-main-info',
	templateUrl: './applicant-main-info.component.html',
	styleUrls: ['./applicant-main-info.component.scss'],
})
export class ApplicantMainInfoComponent implements OnInit {
	constructor(
		private currentUserService: CurrentUserService,
		public translateService: TranslateService,
		private router: Router,
	) {}

	@Input() jobSeekerData!: JobSeeker;
	@Input() applicationDate = new Date();
	@Input() jobPost!: JobPostGETModel | undefined;

	applicantAvatar = '';
	currentCompany!: WorkExperience;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;

	ngOnInit(): void {
		console.log(this.jobPost);
		if (this.jobSeekerData.profile_picture) {
			this.applicantAvatar = apiPaths.files.getFile.replace('{file_key}', this.jobSeekerData.profile_picture);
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

	goToApplicantInfo(): void {
		if (this.jobPost) {
			this.router.navigate(['/admin/talent-acquisition/application/' + this.jobPost._id]);
		}
	}
}
