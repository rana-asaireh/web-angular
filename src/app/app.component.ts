import { Component, OnInit } from '@angular/core';
import { ServiceProvider } from '@shared/models/service-provider.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ServiceProviderService } from '@shared/services/service-provider/service-provider.service';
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
		private serviceProviderService: ServiceProviderService,
	) {}

	ngOnInit(): void {
		this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage());
		this.getWebsiteSettings();
		this.loadLoginProviders();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			if (settings.script) {
				const fragment = document.createRange().createContextualFragment(settings.script);
				document.getElementsByTagName('head')[0].appendChild(fragment);
			}
		});
	}

	loadLoginProviders(): void {
		this.serviceProviderService.getPublicLoginProviders().subscribe((data: ServiceProvider[]) => {
			const facebook = data.find(provider => provider.name === 'facebook');
			if (facebook) {
				this.loadFacebookScript(facebook);
			}
		});
	}

	loadFacebookScript(facebook: ServiceProvider): void {
		const initFuncName = 'fbAsyncInit';
		window[initFuncName] = () => {
			FB.init({
				appId: facebook.required_fields.app_id,
				autoLogAppEvents: true,
				xfbml: true,
				version: 'v12.0',
			});
		};
		const facebookScript = document.createElement('script');
		facebookScript.src = 'https://connect.facebook.net/en_US/all.js';
		facebookScript.async = true;
		facebookScript.defer = true;
		facebookScript.crossOrigin = 'anonymous';
		document.head.appendChild(facebookScript);
	}
}
