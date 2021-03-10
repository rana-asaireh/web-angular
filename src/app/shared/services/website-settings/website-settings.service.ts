import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class WebsiteSettingsService {
	constructor(private http: HttpClient) {}

	getWebsiteSettings(): Observable<any> {
		return this.http.get(`${apiPaths.settings.getWebsiteSettings}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
