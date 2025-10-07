import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReferCandidateModalComponent } from './refer-candidate-modal.component';

import { decodeHtmlEntities } from '@shared/utilities/string';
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
	monthlySalaryRange = '';
	convertedMonthlySalaryRange = '';
	orgStructureUnitsName = '';
	canDisplayMonthlySalaryRange = false;
	shouldShowReferCandidateButton = false;
	decodedCurrencyAbbreviation = '';

	constructor(
		public translateService: TranslateService,
		public websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		public jobSeekerJobsService: JobSeekerJobsService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.canSeeStartDate = this.currentUserService.isLoggedInAndNotJobSeeker();
		this.isStartDateBiggerThanTodayDate = this.checkStartDateBiggerThanTodayDate();
		this.getWebsiteSettings();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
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
		this.decodedCurrencyAbbreviation = decodeHtmlEntities({
			str: this.jobPost?.extra_details?.salary_currency?.abbreviation,
		});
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

	openReferCandidateModal({ event }: { event: MouseEvent }): void {
		event.stopPropagation();
		const modalRef = this.modalService.open(ReferCandidateModalComponent, { size: 'xl' });
		modalRef.componentInstance.jobPostId = this.jobPost._id;
		modalRef.componentInstance.websiteSettings = this.websiteSettings;
	}

	get jobPublishDate(): string {
		return (this.jobPost.hidden_fields?.date_published && this.jobPost.publishing_date) || '';
	}
}
