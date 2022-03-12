import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants';
import { SuggestionItem } from '@shared/models/suggestion-item.model';
import { InternalBenchmarkItem } from '@shared/models/internal-database.model';

@Injectable({
	providedIn: 'root',
})
export class CandidateSearchService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	get(params: { lang: string } = { lang: 'en' }): Observable<any> {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}
		return this.http.get(apiPaths.candidate_search.get, { params });
	}

	profile(id = ''): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}${id}`).pipe(
			map((result: any) => {
				if (!result.custom_fields) {
					result.custom_fields = {};
				}
				return {
					...result,
					...JSON.parse(JSON.stringify(result.custom_fields)),
				};
			}),
		);
	}

	submitTags(jobApplicationId: string, tagsList: any): Observable<any> {
		return this.http.put(`${apiPaths.jobSeeker.submitTags}`, { job_seeker: jobApplicationId, tags: tagsList }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	moveToAppliedStage(params: any): Observable<any> {
		return this.http.post(`${apiPaths.candidate_search.apply}`, params).pipe(
			map((result: any) => {
				return result;
			}),
		);
	}

	/**
	 * get all jobs [published & not expired]
	 * @return Observable
	 */
	getJobsList(currentJobPost: string, title: string): Observable<any> {
		return this.http
			.get(
				`${apiPaths.jobSeeker.jobPost}?published=${true}&expired=${false}&title=${
					title || ''
				}&current_job_post=${currentJobPost || ''}`,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getSuggestions(term: string, field: string): Observable<SuggestionItem[]> {
		return this.http
			.get(apiPaths.candidate_search.getSuggestions.replace('{term}', term).replace('{field}', field))
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	calculateBenchmark(params: any): Observable<InternalBenchmarkItem[]> {
		return this.http.get(apiPaths.candidate_search.internalBenchmark, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
