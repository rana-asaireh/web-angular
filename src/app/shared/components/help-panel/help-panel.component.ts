import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';

@Component({
	selector: 'hyr-help-panel',
	templateUrl: './help-panel.component.html',
	styleUrls: ['./help-panel.component.scss'],
})
export class HelpPanelComponent implements OnInit {
	offcanvasSchema: OffcanvasWrapper = { title: 'settings.help' };
	@Input() isHelpPanelShown = false;
	@Output() showHelpPanelClicked = new EventEmitter();
	isDefaultAuthVisible = true;

	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.isDefaultAuthVisible = websiteSettings.login_and_signup_section_visibility;
		});
	}
}
