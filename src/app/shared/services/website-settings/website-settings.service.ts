import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class WebsiteSettingsService {
	private websiteSettingsObservable = new BehaviorSubject<any>({});
	websiteSettingsObservable$ = this.websiteSettingsObservable.asObservable();

	constructor(private http: HttpClient) {}

	getWebsiteSettings(): Observable<WebsiteSettings> {
		return this.http.get(`${apiPaths.settings.getWebsiteSettings}`).pipe(
			map((data: any) => {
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
