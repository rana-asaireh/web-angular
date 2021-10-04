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

	getHiringTypesDetails(id: string, query: any, page = 1): Observable<any> {
		return this.http.get(
			`${apiPaths.dashboard.hiringTypesDetails.replace('{hiring_type_id}', id)}?${query}&page=${page}`,
		);
	}

	getHiringSourceDetails(id: string, query: any, page = 1): Observable<any> {
		return this.http.get(
			`${apiPaths.dashboard.hiringSourceDetails.replace('{hiring_source_id}', id)}?${query}&page=${page}`,
		);
	}

	getApplicantsByCountryDetails(id: string, query: any, page = 1): Observable<any> {
		return this.http.get(
			`${apiPaths.dashboard.applicantsByCountryDetails.replace('{country_id}', id)}?${query}&page=${page}`,
		);
	}
}
