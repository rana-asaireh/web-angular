import { Component, OnInit } from '@angular/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-header-banner',
	templateUrl: './header-banner.component.html',
	styleUrls: ['./header-banner.component.scss'],
})
export class HeaderBannerComponent implements OnInit {
	canShowHeaderBanner = false;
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
	}
}
