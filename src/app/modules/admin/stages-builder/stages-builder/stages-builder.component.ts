import { Component, OnInit } from '@angular/core';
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
		this.showTemplates = this.websiteSettingsService.getWebsiteSettings().stage_templates_enabled;
		this.loading = false;
	}
}
