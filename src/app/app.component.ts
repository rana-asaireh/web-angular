import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
	constructor(
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}
	ngOnInit(): void {
		this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage());
		this.currentUserService.setTitleAndIcon();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			if (settings.script) {
				const fragment = document.createRange().createContextualFragment(settings.script);
				document.getElementsByTagName('head')[0].appendChild(fragment);
			}
		});
	}
}
