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
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-public-job-list-item',
	templateUrl: './public-job-list-item.component.html',
	styleUrls: ['./public-job-list-item.component.scss'],
})
export class PublicJobListItemComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;
	@Input() score: number | undefined;
	@Input() websiteSettings!: WebsiteSettings;
	isAllShareOptionsOff = false;
	isOrgStructureUnitsVisible = false;
	currentUserLanguage = '';
	logo: SafeUrl | undefined = undefined;
	logoError = false;
	orgStructureUnitsName = '';
	jobTitle = '';
	orgStructureName = '';
	jobCountry = '';

	constructor(
		public translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private themeService: ThemeService,
		public jobSeekerJobsService: JobSeekerJobsService,
		public getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getLogo();
		this.getWebsiteSettings();
		this.initializeJobData();
	}

	initializeJobData(): void {
		this.jobTitle =
			this.jobPost?.translations?.[this.currentUserLanguage]?.title || this.jobPost?.basic_details?.title;
		if (this.isOrgStructureUnitsVisible) {
			this.orgStructureUnitsName = this.jobSeekerJobsService.getOrgStructureUnitsName({ jobPost: this.jobPost });
		}
		this.orgStructureName = this.getFieldTranslation.transform(this.jobPost.basic_details.org_structure);
		this.jobCountry = this.jobPost?.extra_details?.job_country?.job_post || '';
	}

	getWebsiteSettings(): void {
		this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff();
		this.isOrgStructureUnitsVisible = this.websiteSettings.show_org_structure_unit;
	}

	getLogo(): void {
		const logoDetails = this.jobPost?.basic_details?.org_structure?.logo;
		const logoUrl = logoDetails?.translations?.[this.currentUserLanguage] || logoDetails?.logo;

		if (logoUrl) {
			this.logo = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(logoUrl));
		} else {
			this.themeService.themeObservable$.pipe(take(1)).subscribe(theme => {
				const themeLogoUrl = theme?.logo?.translations?.[this.currentUserLanguage] || theme?.logo?.logo;
				if (themeLogoUrl) {
					this.logo = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(themeLogoUrl));
				}
			});
		}
	}

	get jobPublishDate(): string {
		return (this.jobPost.hidden_fields?.date_published && this.jobPost.publishing_date) || '';
	}
}
