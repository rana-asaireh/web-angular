import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { environment } from 'src/environments/environment';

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
		this.getWebsiteSettings();
		this.loadRecpatchScript();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.currentUserService.defaultLanguage = settings.default_language;
			this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage());
			if (settings.head_scripts) {
				const fragment = document.createRange().createContextualFragment(settings.head_scripts);
				document.getElementsByTagName('head')[0].appendChild(fragment);
			}
			if (settings.body_scripts) {
				const fragment = document.createRange().createContextualFragment(settings.body_scripts);
				document.getElementsByTagName('body')[0].prepend(fragment);
			}
		});
	}

	loadRecpatchScript(): void {
		const recaptchaSrc = document.createElement('script');
		recaptchaSrc.src = 'https://www.google.com/recaptcha/enterprise.js?render=' + environment.recaptchaSiteKey;
		recaptchaSrc.async = true;
		recaptchaSrc.defer = true;
		document.head.appendChild(recaptchaSrc);
	}
}
