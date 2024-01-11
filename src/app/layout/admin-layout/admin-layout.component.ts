import { Component, OnInit } from '@angular/core';
import { InactivityService } from '@shared/services/inactivity.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-admin-layout',
	templateUrl: './admin-layout.component.html',
	styleUrls: ['./admin-layout.component.scss'],
})
export class AdminLayoutComponent implements OnInit {
	constructor(private websiteSettingsService: WebsiteSettingsService, private inactivityService: InactivityService) {}
	ngOnInit(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			if (settings.disable_refresher_token) {
				localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
				this.inactivityService.startListening(settings.token_expired_time);
				this.inactivityService.revalidation(settings.token_expired_time);
			}
		});
	}
}
