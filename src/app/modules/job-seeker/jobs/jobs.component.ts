import { Component } from '@angular/core';
import { Router } from '@angular/router';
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
	constructor(public router: Router) {
		this.activeId = router.url.split('?')[0];
	}
}
