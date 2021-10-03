import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class LandingService {
	constructor(public translate: TranslateService, private http: HttpClient) {}

	getActiveLanding(): Observable<any> {
		return this.http.get(`${apiPaths.landing.getActiveLanding}`).pipe(
			map((result: any) => {
				return result.template;
			}),
		);
	}

	updateLandingPage(template: string): Observable<any> {
		return this.http.put(apiPaths.landing.update, {
			template,
		});
	}
}
