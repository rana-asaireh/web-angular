import { Component, Input, OnInit } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { take } from 'rxjs';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
@Component({
	selector: 'hyr-job-list-item',
	templateUrl: './job-list-item.component.html',
	styleUrls: ['./job-list-item.component.scss'],
})
export class JobListItemComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;
	@Input() isApplied = false;
	@Input() score: number | undefined;
	@Input() WebsiteSettings!: WebsiteSettings;
	isAllShareOptionsOff = false;
	isOrgStructureUnitsVisible = false;
	canSeeStartDate = false;
	isStartDateBiggerThanTodayDate = true;
	currentUserLanguage = '';
	logo: SafeUrl | undefined = undefined;
	logoError = false;
	monthlySalaryRange = '';
	convertedMonthlySalaryRange = '';
	orgStructureUnitsName = '';

	constructor(
		public translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private themeService: ThemeService,
		public jobSeekerJobsService: JobSeekerJobsService,
	) {}

	ngOnInit(): void {
		this.canSeeStartDate = this.currentUserService.isLoggedInAndNotJobSeeker();
		this.isStartDateBiggerThanTodayDate = this.checkStartDateBiggerThanTodayDate();
		this.getWebsiteSettings();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getLogo();
		this.getMonthlySalaryRange();
		this.orgStructureUnitsName = this.jobSeekerJobsService.getOrgStructureUnitsName({ jobPost: this.jobPost });
	}

	getMonthlySalaryRange(): void {
		const extraFields = this.jobPost?.extra_details;
		if (extraFields.expected_monthly_salary_from && extraFields.expected_monthly_salary_to) {
			this.monthlySalaryRange = `
			 ${this.jobPost?.extra_details?.expected_monthly_salary_from} -
			 ${this.jobPost?.extra_details?.expected_monthly_salary_to}`;
		}

		if (extraFields.converted_expected_monthly_salary_from && extraFields.converted_expected_monthly_salary_to) {
			this.convertedMonthlySalaryRange = this.jobPost?.extra_details?.converted_expected_monthly_salary_from
				? `${this.jobPost?.extra_details?.converted_expected_monthly_salary_from} -
				 ${this.jobPost?.extra_details?.converted_expected_monthly_salary_to}`
				: '';
		}
	}

	getWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff();
		this.isOrgStructureUnitsVisible = websiteSettings.show_org_structure_unit;
	}

	checkStartDateBiggerThanTodayDate(): boolean {
		return new Date() < new Date(this.jobPost?.extra_details?.start_date);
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
