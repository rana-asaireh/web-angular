import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { environment } from 'src/environments/environment';
import { ActivatedRoute, Router } from '@angular/router';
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
		private router: Router,
	) {}

	ngOnInit(): void {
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
		this.websiteSettingsService.loadWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
			this.currentUserService.websiteSettings = settings;
			this.currentUserService.defaultLanguage = settings.default_language;
			this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage());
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
			if (settings.token_refresh_enabled && this.currentUserService.isCurrentUserLoggedIn()) {
				localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
				this.inactivityService.clickListening(settings.token_expiry_time);
				this.inactivityService.tabChangeRevalidation(settings.token_expiry_time);
			}
			this.readLanguageFromUrl();
			this.router.initialNavigation();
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
				this.phoneInputService.countyCodeObservable$.next(true);
			},
			() => {
				if (this.websiteSettings?.phone_default_country) {
					localStorage.setItem('countryCode', this.websiteSettings?.phone_default_country?.iso_code || '');
					this.phoneInputService.countyCodeObservable$.next(true);
				}
			},
		);
	}
}
