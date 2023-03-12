import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
import { AgencyCandidate } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';

@Component({
	selector: 'hyr-agency-candidate-info',
	templateUrl: './agency-candidate-info.component.html',
	styleUrls: ['./agency-candidate-info.component.scss'],
})
export class AgencyCandidateInfoComponent implements OnInit {
	@Input() user!: AgencyCandidate;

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
		translateDropDownField(this.user.current_country_of_residence);
		translateDropDownField(this.user.current_city_of_residence);
	}

	getProfileImage(): void {
		if (this.user.profile_picture) {
			this.filesService.getFile(this.user.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
