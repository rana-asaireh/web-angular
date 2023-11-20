import { Component, Input, OnInit } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ShareWithJobProvidersModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/share-with-job-providers-modal/share-with-job-providers-modal.component';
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
	isVisbilityWebsiteSettingEnabled = false;
	canSeeStartDate = false;
	isStartDateBiggerThanTodayDate = true;
	currentUserLanguage = '';
	logo: SafeUrl | undefined = undefined;
	logoError = false;

	constructor(
		private modalService: NgbModal,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.canSeeStartDate = this.isLoggedInAndNotJobSeeker();
		this.isStartDateBiggerThanTodayDate = this.checkStartDateBiggerThanTodayDate();
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.isAllShareOptionsOff = this.websiteSettingsService.isAllSharingOptionsOff(settings);
			this.isVisbilityWebsiteSettingEnabled = settings.show_org_structure_unit;
		});
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getLogo();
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
		const modal = this.modalService.open(ShareWithJobProvidersModalComponent, { size: 'lg' });
		modal.componentInstance.url = `${window.location.origin}/jobs/details/${this.jobPost._id}`;
		modal.componentInstance.jobPostId = this.jobPost._id;
		modal.result.then(() => {}).catch(() => {});
	}

	getOrgStructureUnitsName(): string {
		let orgStructureUnits = '';
		const language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.jobPost.basic_details?.org_structure_units?.forEach(unit => {
			unit.name = this.translateField(unit, 'name', language);
			if (this.jobPost.hidden_fields?.org_structure_units?.includes(unit._id)) {
				orgStructureUnits += unit?.name + ' , ';
			}
		});
		// to remove last comma with it's space
		orgStructureUnits = orgStructureUnits.slice(0, orgStructureUnits.length - 2);

		return orgStructureUnits;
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
		}
	}
}
