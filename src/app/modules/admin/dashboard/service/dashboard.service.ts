import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class DashboardService {
	constructor(private http: HttpClient) {}

	getAdvancedFiltersData(query: any): Observable<any> {
		return this.http.get(`${apiPaths.dashboard.advancedFilters}?${query}`);
	}

	getAnalyticsDetails(data: any): Observable<any> {
		console.log(data);
		return this.http.get(
			`${apiPaths.dashboard[data.api].replace('{id}', data?.id)}?${data.query ? data.query + '&' : ''}page=${
				data.page || 1
			}`,
		);
	}
}
