import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class CandidateSearchService {
	constructor(private http: HttpClient) {}

	get(params = '', page = 1): Observable<any> {
		return this.http.get(apiPaths.candidate_search.get + '?page=' + page + '&' + (params || ''));
	}

	getSiteSettings(): Observable<any> {
		return this.http.get(apiPaths.settings.getWebsiteSettings);
	}

	profile(id = ''): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}${id}`).pipe(
			map((result: any) => {
				return result;
			}),
		);
	}
}
