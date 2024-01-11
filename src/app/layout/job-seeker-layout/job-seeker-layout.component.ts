import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { InactivityService } from '@shared/services/inactivity.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import * as url from 'url';
@Component({
	selector: 'hyr-job-seeker-layout',
	templateUrl: './job-seeker-layout.component.html',
	styleUrls: ['./job-seeker-layout.component.scss'],
})
export class JobSeekerLayoutComponent implements OnInit {
	currentUrl!: string;
	constructor(
		public router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private inactivityService: InactivityService,
	) {}
	ngOnInit(): void {
		this.currentUrl = url.parse(this.router.url)?.pathname || '';
		this.router.events.subscribe(() => {
			this.currentUrl = url.parse(this.router.url)?.pathname || '';
		});
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			if (settings.token_refresh_enabled) {
				localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
				this.inactivityService.clickListening(settings.token_expiry_time);
				this.inactivityService.tabChangeRevalidation(settings.token_expiry_time);
			}
		});
	}
}
