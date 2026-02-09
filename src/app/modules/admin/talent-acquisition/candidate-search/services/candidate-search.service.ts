import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SuggestionItem } from '@shared/models/suggestion-item.model';
import { InternalBenchmarkItem } from '@shared/models/internal-database.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JobPosts, JobsListParams } from '@shared/models/job-post.model';
import { Params } from '@angular/router';

@Injectable({
	providedIn: 'root',
})
export class CandidateSearchService {
	allFiltersAggregations: Filters | null = null;

	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private processFilterService: ProcessFiltersService,
	) {}

	get(
		params: { [key: string]: string | number } = { lang: this.currentUserService.defaultLanguage },
	): Observable<any> {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}

		// will use allFiltersAggregations as a caching ref to avoid backend recalculate it all times
		if (Object.keys(this.processFilterService.getAllAggregations()).length) {
			this.allFiltersAggregations = this.processFilterService.getAllAggregations();
		}
		console.log(this.allFiltersAggregations);

		return this.http.get(`${apiPaths.candidate_search.get}?page_load=${!this.allFiltersAggregations}`, { params });
	}

	profile(id = '', action: string = ''): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.profile}${id}`, { params: { action } }).pipe(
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
	getJobsList({
		term = '',
		jobPostId = '',
		userId = '',
		salaryScaleUnits = [],
	}: JobsListParams): Observable<JobPosts> {
		const params = {
			published: true,
			expired: false,
			title: term,
			current_job_post: jobPostId,
			exlcude_jobs_for_jobseeker: userId,
			salary_scale_units: salaryScaleUnits,
		};

		return this.http
			.get(apiPaths.jobSeeker.jobPost, {
				params,
			})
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
	exportExcelCandidateSearch(params: HttpParams): Observable<any> {
		return this.http.get<any>(apiPaths.candidate_search.exportCandidatesDetails, { params });
	}

	hasCandidateSearchExportToExcelPermission(): boolean {
		return this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_EXPORT_TO_EXCEL);
	}

	bulkInviteEligibleCandidates({ params }: { params: Params }): Observable<void> {
		return this.http.post<void>(apiPaths.candidate_search.bulkInviteEligibleCandidates, {}, { params });
	}
}
