import { Component, OnInit } from '@angular/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { USER_TYPES } from '@shared/constants/users';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-header-banner',
	templateUrl: './header-banner.component.html',
	styleUrls: ['./header-banner.component.scss'],
})
export class HeaderBannerComponent implements OnInit {
	canShowHeaderBanner = false;
	systemRemainingDays = 0;
	isShowSystemExpirationDateMsg = false;
	isAuthenticated = false;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}
	ngOnInit(): void {
		this.updateBannerVisibility();
	}
	private updateBannerVisibility(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		const settings = this.websiteSettingsService.getWebsiteSettings();
		this.canShowHeaderBanner = settings?.enable_testing_mode;
		this.systemRemainingDays = settings?.system_remaining_days;

		this.isShowSystemExpirationDateMsg =
			settings.enable_expired_system &&
			settings.system_remaining_days <= 14 &&
			this.isAuthenticated &&
			this.currentUserService.getUserType() !== USER_TYPES.SYSTEM &&
			this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER;
	}
}
