import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { viewFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-shared-approve-profile-info',
	templateUrl: './shared-approve-profile-info.component.html',
	styleUrls: ['./shared-approve-profile-info.component.scss'],
})
export class SharedApproveProfileInfoComponent implements OnChanges {
	@Input() jobApplication!: Applicant;
	@Input() currentLang!: string;
	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	numberOfSkillsToShow = 3;
	ngOnChanges(change: SimpleChanges) {
		if (change.currentLang.currentValue) {
			this.currentLang = change.currentLang.currentValue.toUpperCase();
		}
	}
	downloadCV(fileName?: string): void {
		if (fileName) {
			const fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName));
			viewFile(fileUrl, fileName, this.route, this.router);
		} else {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
			});
		}
	}
}
