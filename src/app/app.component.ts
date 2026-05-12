import { AfterViewInit, Component, ElementRef, HostListener, OnInit } from '@angular/core';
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
import { NextJsIntegrationService } from '@new-version-app/services/next-js-integration.service';
import { AppSyncListenerService } from '@shared/services/app-sync-listener.service';
import { SocketService } from '@shared/services/socket/socket.service';

@Component({
	selector: 'hyr-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, AfterViewInit {
	websiteSettings!: WebsiteSettings;
	constructor(
		private elementRef: ElementRef,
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
		private nextJsIntegrationService: NextJsIntegrationService,
		private appSync: AppSyncListenerService,
		private socketService: SocketService,
	) {}

	ngAfterViewInit(): void {
		if (environment.production) {
			this.elementRef.nativeElement.removeAttribute('ng-version');
		}
	}

	ngOnInit(): void {
		/*
		and should update
		ROBOTS_TXT_RULES
		that has following values:
		Disallow: / and appearInSearchEngine  should be false
		Allow: / and appearInSearchEngine should be true
		 */
		this.appSync.init();
		if (environment.appearInSearchEngine === 'false') {
			this.addNoIndexMetaTag();
		}
		this.checkCurrentUserCookieAndClearStorage();
		this.getWebsiteSettings();
		// this.currentUserService.addGtmToDom();
		this.loadModalDefaultConfig();
		this.loadToolTipConfig();
		this.loadSystemLanguages();
		this.backButtonService.generatePreviousUrl();
	}

	// to handle when the user click on reload, close tab, close browser
	@HostListener('window:beforeunload', ['$event'])
	checkUnsavedChangesOnUnload($event: { returnValue: boolean }): void {
		if (this.browsingService.getHasUnsavedChanges()) {
			$event.returnValue = true;
		}
	}

	readLanguageFromUrl(): void {
		this.route.queryParams.subscribe(params => {
			if (params?.lang) {
				this.currentUserService.switchLanguage(params?.lang === LANGUAGE.EN ? LANGUAGE.EN : LANGUAGE.AR, {
					sync: false,
				});
			}
		});
	}

	checkCurrentUserCookieAndClearStorage(): void {
		const hasUserInStorage = !!this.currentUserService.getUserId();

		this.nextJsIntegrationService.getCookie({ cookieName: 'CURRENT_USER' }).subscribe({
			next: (cookieValue: { hasCookie: boolean }) => {
				if (!cookieValue.hasCookie && hasUserInStorage) {
					this.currentUserService.clearUserDataAndSessionFromLocalStorage();
					window.location.reload();
				} else if (!hasUserInStorage && cookieValue.hasCookie) {
					this.nextJsIntegrationService.deleteCookie({ cookieName: 'CURRENT_USER' }).subscribe();
					return;
				}
			},
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.loadWebsiteSettings().subscribe(settings => {
			this.websiteSettings = settings;
			if (this.currentUserService.isCurrentUserLoggedIn()) {
				this.socketService.initializeSocket();
			}
			this.currentUserService.switchLanguage(this.currentUserService.getCurrentLanguage(), {
				sync: false,
			});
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
		websiteSettings: { token_refresh_enabled: isTokenRefreshEnabled, token_expiry_time: expiredTokenTime },
	}: {
		websiteSettings: WebsiteSettings;
	}): void {
		const isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		const isHandleTokenRefresh = isTokenRefreshEnabled && isUserLoggedIn;
		if (isHandleTokenRefresh) {
			localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
		}
		this.inactivityService.clickListening({ expiredTokenTime, isHandleTokenRefresh });

		this.inactivityService.tabChangeRevalidation({
			expiredTokenTime,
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
