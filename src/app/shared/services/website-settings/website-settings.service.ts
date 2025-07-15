import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { camelCase, decodeHtmlEntities, upperCase } from '@shared/utilities/string';
import { Title } from '@angular/platform-browser';
import { ThemeService } from 'src/app/modules/admin/settings/theme/theme.service';
import { Theme } from '@shared/models/theme.model';
import { LANGUAGE, META_TAGS_NAMES } from '@shared/constants/website-settings';
import { MaintenanceBannerService } from '@modules/v2/alerts/services/maintenance-banner.service';
import { MetaService } from '@shared/services/meta.service';

@Injectable({
	providedIn: 'root',
})
export class WebsiteSettingsService {
	hiddenFields: string[] = [];
	private websiteSettings!: WebsiteSettings;
	currentUserLanguage = '';
	constructor(
		private http: HttpClient,
		private metaService: MetaService,
		private titleService: Title,
		private themeService: ThemeService,
		private currentUserService: CurrentUserService,
		private maintenanceBannerService: MaintenanceBannerService,
	) {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getWebsiteSettings(): WebsiteSettings {
		return this.websiteSettings;
	}

	loadWebsiteSettings(): Observable<WebsiteSettings> {
		return this.http.get(`${apiPaths.settings.getWebsiteSettings}`).pipe(
			map((data: any) => {
				data.default_currency_obj = data.default_currency;
				const shouldGetCurrencyTranslation =
					data.default_currency.translations &&
					this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN &&
					data.default_currency.symbol !== 'SR';

				if (shouldGetCurrencyTranslation) {
					data.default_currency =
						data.default_currency.translations[
							upperCase(this.currentUserService.getCurrentLanguage())
						].name;
				}
				data.company_name =
					data.translations?.[this.currentUserLanguage]?.company_name ||
					data.translations?.[LANGUAGE.EN.toUpperCase()]?.company_name ||
					data.translations?.[LANGUAGE.AR.toUpperCase()]?.company_name;
				this.hiddenFields = data.hidden_fields;

				data.default_currency = decodeHtmlEntities({
					str: data?.default_currency.abbreviation || data?.default_currency || '',
				});
				this.updateTheme({
					logo: data.logo,
					primary_color: data.primary_color,
					secondary_color: data.secondary_color,
					heading_color: data.heading_color,
					text_color: data.text_color,
				});
				this.setTitleAndIcon(data);
				this.updateMetaTags(data);
				this.websiteSettings = data;
				this.currentUserService.websiteSettings = data;
				this.currentUserService.defaultLanguage = data.default_language;
				this.maintenanceBannerService.updateMaintenanceDetailsFromWebsiteSettings({
					message: this.websiteSettings?.maintenance_details?.message,
				});
				return data;
			}),
		);
	}

	updateTheme(them: Theme): void {
		this.themeService.applyTheme(them);
		this.themeService.propagateThemeObservable(them);
	}

	updateWebsiteSettings(websiteSettings: WebsiteSettings): Observable<WebsiteSettings> {
		return this.http.put(`${apiPaths.settings.updateWebsiteSettings}`, websiteSettings).pipe(
			map((data: any) => {
				this.loadWebsiteSettings();
				return data;
			}),
		);
	}

	updateMetaTags(websiteSettings: WebsiteSettings): void {
		const {
			main_site_title,
			company_name,
			site_description: description,
			default_social_sharing_image,
			site_keywords,
		} = websiteSettings || {};
		const title = main_site_title || company_name;
		const imageUrl = default_social_sharing_image
			? apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(default_social_sharing_image))
			: '';
		const url = window.location.href;
		const keywords = site_keywords?.toString();

		this.metaService.updateMeta([
			{ name: META_TAGS_NAMES.TITLE, content: title },
			{ name: META_TAGS_NAMES.DESCRIPTION, content: description },
			{ name: META_TAGS_NAMES.TYPE, content: 'domain' },
			{ name: META_TAGS_NAMES.URL, content: url },
			{ name: META_TAGS_NAMES.KEYWORDS, content: keywords },
			{
				name: META_TAGS_NAMES.IMAGE,
				content: imageUrl,
			},

			// Open Graph Tags
			{ property: 'og:title', content: title },
			{ property: 'og:description', content: description },
			{ property: 'og:type', content: 'website' },
			{ property: 'og:url', content: url },
			{ property: 'og:image', content: imageUrl },
			{ property: 'og:site_name', content: title },

			// Twitter Card Tags
			{ name: 'twitter:card', content: 'summary_large_image' },
			{ name: 'twitter:title', content: title },
			{ name: 'twitter:description', content: description },
			{ name: 'twitter:image', content: imageUrl },
			{ name: 'twitter:url', content: url },
		]);
	}

	setTitleAndIcon(websiteSettings: WebsiteSettings): void {
		this.titleService.setTitle(websiteSettings.main_site_title || websiteSettings.company_name);
		(document.querySelector('#appIcon') as HTMLLinkElement).href = websiteSettings.favicon
			? apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(websiteSettings.favicon))
			: '';
	}

	isHiddenField(field: string): boolean {
		return this.hiddenFields.includes(camelCase(field));
	}

	isAllSharingOptionsOff(): boolean {
		if (this.websiteSettings?.social_media) {
			const {
				show_facebook_icon,
				show_twitter_icon,
				show_whatsapp_icon,
				show_linkedIn_icon, // eslint-disable-line  @typescript-eslint/naming-convention
				show_email_icon,
			} = this.websiteSettings?.social_media || {};
			if (
				!show_facebook_icon &&
				!show_twitter_icon &&
				!show_whatsapp_icon &&
				!show_linkedIn_icon && // eslint-disable-line  @typescript-eslint/naming-convention
				(!show_email_icon || !this.currentUserService.isCurrentUserLoggedIn())
			) {
				return true;
			}
			return false;
		}
		return false;
	}
}
