import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
@Component({
	selector: 'hyr-root',
	templateUrl: './jobs.component.html',
	styleUrls: ['./jobs.component.scss'],
})
export class JobsComponent {
	activeId = '/job-seeker/jobs';
	showJobSuggestions = false;
	websiteSettings!: WebsiteSettings;
	constructor(public router: Router, private websiteSettingsService: WebsiteSettingsService) {
		this.activeId = router.url.split('?')[0];
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
			this.showJobSuggestions = settings.show_job_suggestions;
		});
	}
}
