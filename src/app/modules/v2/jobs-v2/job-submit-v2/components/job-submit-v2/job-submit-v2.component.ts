import { Component, OnInit } from '@angular/core';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';
import { FormGroup } from '@angular/forms';
import { CheckIfFieldIsShownType, ShowWhen } from '@shared/models/job-submit.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-job-submit-v2',
	templateUrl: './job-submit-v2.component.html',
	styleUrls: ['./job-submit-v2.component.scss'],
})
export class JobSubmitV2Component implements OnInit {
	jobSubmitSchema = this.jobSubmitServiceV2.mz;
	form = new FormGroup({});
	utils = this.jobSubmitServiceV2.utils;
	websiteSettings!: WebsiteSettings;
	constructor(public jobSubmitServiceV2: JobSubmitV2Service, private websiteSettingsService: WebsiteSettingsService) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	ngOnInit(): void {}
	checkIfFieldShown({
		showWhenObject,
		websiteSettings,
		form,
		permissionHandlerKey,
	}: Omit<CheckIfFieldIsShownType, 'showWhenObject'> & { showWhenObject?: ShowWhen }): boolean {
		if (showWhenObject) {
			return this.jobSubmitServiceV2.utils.checkIfFieldIsShown({
				showWhenObject,
				websiteSettings,
				form,
			});
		} else if (permissionHandlerKey) {
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]();
		}
		return true;
	}
	checkIfSectionShown({ permissionHandlerKey }: { permissionHandlerKey?: string }): boolean {
		if (permissionHandlerKey) {
			console.log(permissionHandlerKey);
			return this.jobSubmitServiceV2.utils.hasPermissionHandler?.[permissionHandlerKey]();
		}
		return true;
	}
}
