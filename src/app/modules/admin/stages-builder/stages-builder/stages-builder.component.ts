import { Component, OnInit } from '@angular/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-stages-builder',
	templateUrl: './stages-builder.component.html',
	styleUrls: ['./stages-builder.component.scss'],
})
export class StagesBuilderComponent implements OnInit {
	loading = true;
	showTemplates = false;
	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.showTemplates = websiteSettings.stage_templates_enabled;
			this.loading = false;
		});
	}
}
