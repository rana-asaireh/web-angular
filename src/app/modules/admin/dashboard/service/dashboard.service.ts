import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class DashboardService {
	constructor(
		private http: HttpClient,
		private translateFieldService: TranslateFieldService,
		private currentUserService: CurrentUserService,
	) {}

	getAdvancedFiltersData(query: any): Observable<any> {
		const lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		return this.http.get(`${apiPaths.dashboard.advancedFilters}?${query}`).pipe(
			map((data: any) => {
				data.percentages?.forEach((item: any) => {
					item.name = this.translateFieldService.translateField(item, 'name');
					if (Array.isArray(item.values)) {
						item.values?.forEach((value: any) => {
							value.name = value.name[lang]?.job_post
								? value.name[lang].job_post
								: value.name[lang]?.name
								? value.name[lang]?.name
								: value.name.AR;
						});
					}
				});
				return data;
			}),
		);
	}

	getAnalyticsDetails(data: any): Observable<any> {
		return this.http.get(
			`${apiPaths.dashboard[data.api].replace('{id}', data?.id)}?${data.query ? data.query + '&' : ''}page=${
				data.page || 1
			}`,
		);
	}
}
