import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LANGUAGE } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { upperCase } from '@shared/utilities/string';

@Injectable({
	providedIn: 'root',
})
export class WebsiteSettingsService {
	private websiteSettingsObservable = new BehaviorSubject<any>({});
	websiteSettingsObservable$ = this.websiteSettingsObservable.asObservable();

	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	getWebsiteSettings(): Observable<WebsiteSettings> {
		return this.http.get(`${apiPaths.settings.getWebsiteSettings}`).pipe(
			map((data: any) => {
				if (
					data.default_currency.translations &&
					this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN
				) {
					data.default_currency =
						data.default_currency.translations[
							upperCase(this.currentUserService.getCurrentLanguage())
						].name;
				}

				data.default_currency = data?.default_currency.abbreviation || data?.default_currency || '';
				this.propagateWebsiteObservable(data);
				return data;
			}),
		);
	}

	propagateWebsiteObservable(websiteData: WebsiteSettings): void {
		this.websiteSettingsObservable.next(websiteData);
	}
}
