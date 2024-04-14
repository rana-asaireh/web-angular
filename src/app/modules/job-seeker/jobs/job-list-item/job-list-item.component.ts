import { Component, Input, OnInit } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { getDifferenceInDays, getDifferenceInMS, getHours, getMinutes } from '@shared/utilities/dates';
import { take } from 'rxjs';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { getAlpha } from '@shared/utilities/url';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
@Component({
	selector: 'hyr-job-list-item',
	templateUrl: './job-list-item.component.html',
	styleUrls: ['./job-list-item.component.scss'],
})
export class JobListItemComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;
	@Input() isPublic = false;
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
	// monthlySalaryRange = '';
	// convertedMonthlySalaryRange = '';
	publishingTime = {
		publishingDatedDays: 0,
		publishingDateHours: 0,
		publishingDateMinutes: 0,
	};
	publishingDate!: Date;

	constructor(
		private modalService: NgbModal,
		public translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private themeService: ThemeService,
	) {}

	ngOnInit(): void {
		this.canSeeStartDate = this.isLoggedInAndNotJobSeeker();
		this.isStartDateBiggerThanTodayDate = this.checkStartDateBiggerThanTodayDate();
		this.getWebsiteSettings();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getLogo();
		// this.getMonthlySalaryRange();
		this.generatePublishDateTime();
	}

	// getMonthlySalaryRange(): void {
	// 	this.monthlySalaryRange = `
	// 	 ${this.jobPost?.extra_details?.expected_monthly_salary_from} -
	// 	 ${this.jobPost?.extra_details?.expected_monthly_salary_to}`;

	// 	this.convertedMonthlySalaryRange = this.jobPost?.extra_details?.converted_expected_monthly_salary_from
	// 		? `${this.jobPost?.extra_details?.converted_expected_monthly_salary_from} -
	// 		 ${this.jobPost?.extra_details?.converted_expected_monthly_salary_to}`
	// 		: '';
	// }

	generatePublishDateTime(): void {
		const publishingDate = this.jobPost.publishing_date;
		if (!publishingDate) {
			return;
		}
		this.publishingDate = new Date(publishingDate);
		const now = new Date();
		const differenceInMSeconds = getDifferenceInMS(this.publishingDate, now);
		this.publishingTime.publishingDatedDays = getDifferenceInDays(this.publishingDate, now);
		this.publishingTime.publishingDateHours = getHours(differenceInMSeconds);
		this.publishingTime.publishingDateMinutes = getMinutes(differenceInMSeconds);
	}

	getWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff();
		this.isOrgStructureUnitsVisible = websiteSettings.show_org_structure_unit;
	}

	checkStartDateBiggerThanTodayDate(): boolean {
		return new Date() < new Date(this.jobPost?.extra_details?.start_date);
	}

	isLoggedInAndNotJobSeeker(): boolean {
		return (
			this.currentUserService.isCurrentUserLoggedIn() &&
			this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER
		);
	}

	openSocialSharePopup(event: MouseEvent): void {
		event.stopPropagation();
		const modal = this.modalService.open(SocialButtonsComponent, { size: 'lg' });
		modal.componentInstance.jobPostId = this.jobPost._id;
		modal.componentInstance.url = window.location.origin + getAlpha() + '/jobs/details/' + this.jobPost._id;

		modal.result.then(() => {}).catch(() => {});
	}

	getOrgStructureUnitsName(): string {
		const orgStructureUnits: string[] = [];
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.jobPost.basic_details?.org_structure_units?.forEach(unit => {
			unit.name = this.translateField(unit, 'name', language);
			if (this.jobPost.hidden_fields?.org_structure_units?.includes(unit._id)) {
				orgStructureUnits.push(`${unit?.name.trim()}`);
			}
		});
		return orgStructureUnits.join(`${this.translateService.instant('others.comma')} `);
	}
	translateField(item: any, key: string, language: string): string {
		return item.translations?.[language]?.[key] || item.name;
	}

	navigateToJobDetails(): void {
		this.router.navigateByUrl('/jobs/details/' + this.jobPost._id);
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
