import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { USER_TYPES } from '@shared/constants/users';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-job-list-item',
	templateUrl: './job-list-item.component.html',
	styleUrls: ['./job-list-item.component.scss'],
})
export class JobListItemComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;
	@Input() isPublic = false;
	isAllShareOptionsOff = false;
	isVisbilityWebsiteSettingEnabled = false;
	canSeeStartDate = false;
	isStartDateBiggerThanTodayDate = true;
	currentUserLanguage = '';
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

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent, { centered: true });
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
		this.router.navigateByUrl(
			!this.currentUserService.getUserData()
				? '/jobs/details/' + this.jobPost._id
				: '/job-seeker/jobs/details/' + this.jobPost._id,
		);
	}
}
