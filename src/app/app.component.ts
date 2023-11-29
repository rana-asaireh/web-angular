import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { environment } from 'src/environments/environment';
import { ActivatedRoute } from '@angular/router';
import { LANGUAGE } from '@shared/constants/website-settings';
import { PhoneInputService } from '@shared/components/form-inputs/components/phone-input/phone-input.service';
import { NgbModalConfig, NgbTooltipConfig } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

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
		private modalConfig: NgbModalConfig,
		private toolTipConfig: NgbTooltipConfig,
	) {}

	ngOnInit(): void {
		this.readLanguageFromUrl();
		this.getWebsiteSettings();
		this.loadRecpatchScript();
		this.loadModalDefaultConfig();
		this.loadToolTipConfig();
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

	loadModalDefaultConfig(): void {
		this.modalConfig.centered = true;
		this.modalConfig.backdropClass = 'w-100 h-100';
		this.modalConfig.backdrop = 'static';
		this.modalConfig.keyboard = false;
	}

	loadToolTipConfig(): void {
		this.toolTipConfig.placement = `${
			this.currentUserService.getCurrentLanguage().toUpperCase() === 'AR' ? 'left' : 'right'
		} auto`;
		//displayed when the user hovers over the element
		this.toolTipConfig.triggers = 'hover';
		// used to make sure the ngToolTip overflow over an element
		this.toolTipConfig.container = 'body';
	}
}
