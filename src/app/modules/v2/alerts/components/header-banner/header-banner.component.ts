import { Component, OnInit } from '@angular/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-header-banner',
	templateUrl: './header-banner.component.html',
	styleUrls: ['./header-banner.component.scss'],
})
export class HeaderBannerComponent implements OnInit {
	canShowHeaderBanner = false;

	constructor(private websiteSettingsService: WebsiteSettingsService) {}
	ngOnInit(): void {
		this.canShowHeaderBanner = this.websiteSettingsService.getWebsiteSettings()?.enable_testing_mode;
	}
}
