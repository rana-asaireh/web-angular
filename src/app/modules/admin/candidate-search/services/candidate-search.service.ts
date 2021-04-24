import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class CandidateSearchService {
	constructor(private http: HttpClient) {}

	get(): Observable<any> {
		return this.http.get(apiPaths.candidate_search.get);
	}

	getSiteSettings(): Observable<any> {
		return this.http.get(apiPaths.settings.getWebsiteSettings);
	}
}
