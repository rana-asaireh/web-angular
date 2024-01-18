import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-root',
	templateUrl: './jobs.component.html',
	styleUrls: ['./jobs.component.scss'],
})
export class JobsComponent {
	activeId = '/job-seeker/jobs';
	websiteSettings!: WebsiteSettings;
	constructor(public router: Router, private websiteSettingsService: WebsiteSettingsService) {
		this.activeId = router.url.split('?')[0];
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
		});
	}
}
