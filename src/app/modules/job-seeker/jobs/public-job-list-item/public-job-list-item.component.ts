import { Component, Input, OnInit } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { take } from 'rxjs';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';

@Component({
	selector: 'hyr-public-job-list-item',
	templateUrl: './public-job-list-item.component.html',
	styleUrls: ['./public-job-list-item.component.scss'],
})
export class PublicJobListItemComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;
	@Input() score: number | undefined;
	@Input() WebsiteSettings!: WebsiteSettings;
	isAllShareOptionsOff = false;
	isOrgStructureUnitsVisible = false;
	canSeeStartDate = false;
	isStartDateBiggerThanTodayDate = true;
	currentUserLanguage = '';
	logo: SafeUrl | undefined = undefined;
	logoError = false;
	orgStructureUnitsName = '';
	publishingDate!: Date | undefined;

	constructor(
		public translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private themeService: ThemeService,
		public jobSeekerJobsService: JobSeekerJobsService,
	) {}

	ngOnInit(): void {
		this.canSeeStartDate = this.currentUserService.isLoggedInAndNotJobSeeker();
		this.publishingDate = this.jobPost.publishing_date;
		this.getWebsiteSettings();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getLogo();
		this.orgStructureUnitsName = this.jobSeekerJobsService.getOrgStructureUnitsName({ jobPost: this.jobPost });
	}

	getWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff();
		this.isOrgStructureUnitsVisible = websiteSettings.show_org_structure_unit;
	}

	getLogo(): void {
		const logoUrl =
			this.jobPost?.basic_details?.org_structure?.logo?.translations?.[this.currentUserLanguage] ||
			this.jobPost?.basic_details?.org_structure?.logo?.logo;
		if (logoUrl) {
			this.logo = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(logoUrl));
		} else {
			this.themeService.themeObservable$.pipe(take(1)).subscribe(theme => {
				if (theme && theme.logo) {
					this.logo = apiPaths.files.getFile.replace(
						'{file_key}',
						encodeURIComponent(theme.logo?.translations?.[this.currentUserLanguage] || theme.logo?.logo),
					);
				}
			});
		}
	}
}
