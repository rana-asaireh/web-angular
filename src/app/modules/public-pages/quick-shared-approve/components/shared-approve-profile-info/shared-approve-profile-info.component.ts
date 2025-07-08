import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-shared-approve-profile-info',
	templateUrl: './shared-approve-profile-info.component.html',
	styleUrls: ['./shared-approve-profile-info.component.scss'],
})
export class SharedApproveProfileInfoComponent implements OnChanges {
	@Input() jobApplication!: Applicant;
	@Input() currentLang!: string;
	@Input() actionToken = '';
	@Input() websiteSettings!: WebsiteSettings;

	constructor(
		private toastService: ToastService,
		private translateService: TranslateService,
		private filesService: FilesService,
	) {}
	numberOfSkillsToShow = 3;
	ngOnChanges(change: SimpleChanges) {
		if (change.currentLang.currentValue) {
			this.currentLang = change.currentLang.currentValue.toUpperCase();
		}
	}
	downloadCV(fileName?: string): void {
		if (fileName) {
			this.filesService.downloadFile({
				fileKey: encodeURIComponent(fileName),
				fileName,
				token: this.actionToken,
			});
		} else {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
		}
	}

	getRecruiters(recruiters: { [key: string]: any }): string[] {
		return recruiters.map((recruiter: { full_name: string }) => {
			return recruiter.full_name;
		});
	}
}
