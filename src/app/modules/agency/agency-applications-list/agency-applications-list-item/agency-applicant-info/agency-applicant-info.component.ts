import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { DomSanitizer } from '@angular/platform-browser';
import { FilesService } from '@shared/services/files.service';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';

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
	) {}

	ngOnInit(): void {
		this.getProfileImage();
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
