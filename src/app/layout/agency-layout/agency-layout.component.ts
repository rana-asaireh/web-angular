import { Component, OnInit } from '@angular/core';
import { InactivityService } from '@shared/services/inactivity.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-agency-layout',
	templateUrl: './agency-layout.component.html',
	styleUrls: ['./agency-layout.component.scss'],
})
export class AgencyLayoutComponent implements OnInit {
	constructor(private websiteSettingsService: WebsiteSettingsService, private inactivityService: InactivityService) {}
	ngOnInit(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			if (settings.token_refresh_enabled) {
				localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
				this.inactivityService.clickListening(settings.token_expiry_time);
				this.inactivityService.tabChangeRevalidation(settings.token_expiry_time);
			}
		});
	}
}
