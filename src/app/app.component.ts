import { Component, HostListener, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LANGUAGE } from '@shared/constants/website-settings';
import { PhoneInputService } from '@shared/components/form-inputs/components/phone-input/phone-input.service';
import { NgbModalConfig, NgbTooltipConfig } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InactivityService } from '@shared/services/inactivity.service';
import { apiPaths } from '@shared/api-paths';
import { DictionaryLanguagesService } from '@modules/technical-settings/system-languages/dictionary-languages.service';
import { BackButtonService } from '@shared/components/back/back.service';
import { BrowsingService } from '@shared/services/browsing.service';
import { environment } from '../environments/environment';
import { MetaService } from '@shared/services/meta.service';
import { fromEvent } from 'rxjs';
import { filter, distinctUntilChanged, map } from 'rxjs/operators';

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
		private browsingService: BrowsingService,
		private meta: MetaService,
	) {}

	ngOnInit(): void {
		/*
        and should update
        ROBOTS_TXT_RULES
        that has following values:
        Disallow: / and appearInSearchEngine  should be false
        Allow: / and appearInSearchEngine should be true
         */
		if (environment.appearInSearchEngine === 'false') {
			this.addNoIndexMetaTag();
		}
		this.getWebsiteSettings();
		this.currentUserService.addGtmToDom();
		this.loadModalDefaultConfig();
		this.loadToolTipConfig();
		this.loadSystemLanguages();
		this.backButtonService.generatePreviousUrl();
		this.reloadOnLanguageChange();
	}

	// to handle when the user click on reload, close tab, close browser
	@HostListener('window:beforeunload', ['$event'])
	checkUnsavedChangesOnUnload($event: { returnValue: boolean }): void {
		if (this.browsingService.getHasUnsavedChanges()) {
			$event.returnValue = true;
		}
	}
	/**
	 * Listens for changes to the 'language' item in localStorage across different browser tabs.
	 * If the language is changed in another tab, this will trigger a page reload
	 * to ensure the application reflects the newly selected language.
	 */
	reloadOnLanguageChange(): void {
		fromEvent<StorageEvent>(window, 'storage')
			.pipe(
				filter(event => event.key === 'language'),
				map(event => event.newValue),
				distinctUntilChanged(),
			)
			.subscribe(() => {
				location.reload();
			});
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
			this.handleInactivityValidation({ websiteSettings: this.websiteSettings });
			this.readLanguageFromUrl();
			this.router.initialNavigation();
		});
	}

	handleInactivityValidation({
		websiteSettings: { token_refresh_enabled, token_expiry_time },
	}: {
		websiteSettings: WebsiteSettings;
	}): void {
		const isTokenRefreshEnabled = token_refresh_enabled;
		const isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		const isHandleTokenRefresh = isTokenRefreshEnabled && isUserLoggedIn;
		if (isHandleTokenRefresh) {
			localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
			this.inactivityService.clickListening(token_expiry_time);
		}

		this.inactivityService.tabChangeRevalidation({
			expiredTokenTime: token_expiry_time,
			isHandleTokenRefresh,
		});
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
	addNoIndexMetaTag() {
		this.meta.updateMeta([{ name: 'robots', content: 'noindex, nofollow' }]);
	}
}
