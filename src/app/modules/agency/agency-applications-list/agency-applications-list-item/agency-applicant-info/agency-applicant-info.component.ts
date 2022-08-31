import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { DomSanitizer } from '@angular/platform-browser';
import { FilesService } from '@shared/services/files.service';
import { TranslateService } from '@ngx-translate/core';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-agency-applicant-info',
	templateUrl: './agency-applicant-info.component.html',
	styleUrls: ['./agency-applicant-info.component.scss'],
})
export class AgencyApplicantInfoComponent implements OnInit {
	@Input() applicant!: Applicant;
	@Input() currentStageName = '';
	profileImage: any;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;

	constructor(
		private sanitizer: DomSanitizer,
		private filesService: FilesService,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getProfileImage();
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			this.translateCardFields();
		}
	}

	translateCardFields(): void {
		translateDropDownField(this.applicant.jobseeker.current_country_of_residence);
		translateDropDownField(this.applicant.jobseeker.current_city_of_residence);
	}

	getProfileImage(): void {
		if (this.applicant.jobseeker.profile_picture) {
			this.filesService.getFile(this.applicant.jobseeker.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
