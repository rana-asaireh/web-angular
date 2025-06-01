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
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReferCandidateModalComponent } from './refer-candidate-modal.component';

@Component({
	selector: 'hyr-job-list-item',
	templateUrl: './job-list-item.component.html',
	styleUrls: ['./job-list-item.component.scss'],
})
export class JobListItemComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;
	@Input() isApplied = false;
	@Input() score: number | undefined;
	@Input() websiteSettings!: WebsiteSettings;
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
	canDisplayMonthlySalaryRange = false;
	shouldShowReferCandidateButton = false;

	constructor(
		public translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private themeService: ThemeService,
		public jobSeekerJobsService: JobSeekerJobsService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.canSeeStartDate = this.currentUserService.isLoggedInAndNotJobSeeker();
		this.isStartDateBiggerThanTodayDate = this.checkStartDateBiggerThanTodayDate();
		this.getWebsiteSettings();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getLogo();
		this.getMonthlySalaryRange();
		this.canDisplayMonthlySalaryRange = !!(
			this.jobPost?.hidden_fields?.monthly_salary_range &&
			!this.websiteSettingsService.isHiddenField('monthly_salary_range') &&
			(this.monthlySalaryRange || this.convertedMonthlySalaryRange)
		);
		this.shouldShowReferCandidateButton = this.jobSeekerJobsService.shouldDisplayReferredCandidates();
		if (this.isOrgStructureUnitsVisible) {
			this.orgStructureUnitsName = this.jobSeekerJobsService.getOrgStructureUnitsName({ jobPost: this.jobPost });
		}
	}

	getMonthlySalaryRange(): void {
		const {
			expected_monthly_salary_from,
			expected_monthly_salary_to,
			converted_expected_monthly_salary_from,
			converted_expected_monthly_salary_to,
		} = this.jobPost?.extra_details || {};
		if (expected_monthly_salary_from && expected_monthly_salary_to) {
			this.monthlySalaryRange = `
			 ${expected_monthly_salary_from} -
			 ${expected_monthly_salary_to}`;
		}

		if (converted_expected_monthly_salary_from && converted_expected_monthly_salary_to) {
			this.convertedMonthlySalaryRange = converted_expected_monthly_salary_from
				? `${converted_expected_monthly_salary_from} -
				 ${converted_expected_monthly_salary_to}`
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

	openReferCandidateModal({ event }: { event: MouseEvent }): void {
		event.stopPropagation();
		const modalRef = this.modalService.open(ReferCandidateModalComponent, { size: 'xl' });
		modalRef.componentInstance.jobPostId = this.jobPost._id;
		modalRef.componentInstance.websiteSettings = this.websiteSettings;
	}
}
