import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { environment } from 'src/environments/environment';
import { ActivatedRoute } from '@angular/router';
import { LANGUAGE } from '@shared/constants/website-settings';
import { PhoneInputService } from '@shared/components/form-inputs/components/phone-input/phone-input.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InactivityService } from '@shared/services/inactivity.service';

@Component({
	selector: 'hyr-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
	websiteSettings!: WebsiteSettings;

	constructor(
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private route: ActivatedRoute,
		private phoneInputService: PhoneInputService,
		private inactivityService: InactivityService,
	) {}

	ngOnInit(): void {
		this.readLanguageFromUrl();
		this.getWebsiteSettings();
		this.loadRecpatchScript();
	}

	readLanguageFromUrl(): void {
		this.route.queryParams.subscribe(params => {
			if (params?.lang) {
				this.currentUserService.switchLanguage(params?.lang === LANGUAGE.EN ? LANGUAGE.EN : LANGUAGE.AR);
			}
		});
	}

	getWebsiteSettings(): void {
		this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage());
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
			this.currentUserService.defaultLanguage = settings.default_language;
			if (settings.head_scripts) {
				const fragment = document.createRange().createContextualFragment(settings.head_scripts);
				document.getElementsByTagName('head')[0].prepend(fragment);
			}
			if (settings.body_scripts) {
				const fragment = document.createRange().createContextualFragment(settings.body_scripts);
				document.getElementsByTagName('body')[0].prepend(fragment);
			}
			const cachedCountryCode = localStorage.getItem('countryCode');
			if (!cachedCountryCode) {
				this.checkCountryCodeFromCookies();
			}
			if (settings.disable_refresher_token && this.currentUserService.isCurrentUserLoggedIn()) {
				localStorage.setItem('sessionTimeOut', JSON.stringify(settings.token_expired_time));
				localStorage.setItem('enableSessionTimeOut', JSON.stringify(true));
				localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
				localStorage.setItem('userLogedIn', JSON.stringify(true));
				this.inactivityService.tiggerInactiveSessionTimeOut();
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

	checkCountryCodeFromCookies(): void {
		this.phoneInputService.lookupCurrentCountry().subscribe(
			(result: { country: string }) => {
				localStorage.setItem('countryCode', result.country);
			},
			error => {
				if (
					error?.error?.error?.title === 'Rate limit exceeded' &&
					this.websiteSettings?.phone_default_country
				) {
					localStorage.setItem('countryCode', this.websiteSettings?.phone_default_country?.iso_code || '');
				}
			},
		);
	}
}
