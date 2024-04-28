import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { environment } from 'src/environments/environment';
import { ActivatedRoute, Router } from '@angular/router';
import { LANGUAGE } from '@shared/constants/website-settings';
import { PhoneInputService } from '@shared/components/form-inputs/components/phone-input/phone-input.service';
import { NgbModalConfig, NgbTooltipConfig } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InactivityService } from '@shared/services/inactivity.service';
import { apiPaths } from '@shared/api-paths';
import { DictionaryLanguagesService } from './modules/technical-settings/system-languages/dictionary-languages.service';
import { BackButtonService } from '@shared/components/back/back.service';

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
		private modalConfig: NgbModalConfig,
		private toolTipConfig: NgbTooltipConfig,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private router: Router,
		private backButtonService: BackButtonService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.loadGoogleTagManager();
		this.loadRecpatchScript();
		this.loadModalDefaultConfig();
		this.loadToolTipConfig();
		this.loadSystemLanguages();
		this.backButtonService.generatePreviousUrl();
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

	// TODO: to get google tag id from env or technical settings
	loadGoogleTagManager(): void {
		if (this.currentUserService.isCurrentUserLoggedIn()) {
			this.currentUserService.initializeUserDataForDataLayer();
		}
		const googleTagsHead = document.createElement('script');
		googleTagsHead.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
		new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
		j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
		'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
		})(window,document,'script','dataLayer','${environment.googleTagId}');`;
		document.head.appendChild(googleTagsHead);
		const googleTagsBody = document.createElement('noscript');
		googleTagsBody.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id='${environment.googleTagId}'"
		height="0" width="0" style="display:none;visibility:hidden"></iframe>`;
		document.body.appendChild(googleTagsBody);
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

	loadSystemLanguages(): void {
		this.dictionaryLanguagesService
			.getDictionaryLanguagesList(apiPaths?.dictionaryLanguages?.dictionaryLanguagesList)
			.subscribe();
	}
}
