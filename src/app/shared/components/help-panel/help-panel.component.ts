import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-help-panel',
	templateUrl: './help-panel.component.html',
	styleUrls: ['./help-panel.component.scss'],
})
export class HelpPanelComponent implements OnInit {
	@Input() isHelpPanelShown = false;
	@Output() showHelpPanelClicked = new EventEmitter();
	isDefaultAuthVisible = true;

	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.isDefaultAuthVisible = this.websiteSettingsService.getWebsiteSettings().login_and_signup_section_visibility;
	}
}
