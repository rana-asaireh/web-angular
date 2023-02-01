import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { FilterStatusOptions } from '@shared/models/user.model';
import { JobQuestions, JobQuestionsGroup } from '@shared/models/job-questions.model';

@Injectable({
	providedIn: 'root',
})
export class JobQuestionsService {
	constructor(private http: HttpClient) {}

	/**
	 * get questions group list
	 * @return Observable
	 */
	getAll(
		page: number = 1,
		searchQuery: any = { query: '', filter: FilterStatusOptions.ACTIVE },
		limit: number = 12,
	): Observable<JobQuestions> {
		return this.http
			.get(
				`${apiPaths.admin.jobQuestions.getAll}?status=${searchQuery.filter}&name=${searchQuery.query}&page=${page}&limit=${limit}`,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * get question group item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<JobQuestionsGroup> {
		return this.http.get(apiPaths.admin.jobQuestions.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create new questions group
	 * @return Observable
	 */
	create(jobQuestionGroupData: any): Observable<any> {
		return this.http.post(apiPaths.admin.jobQuestions.create, jobQuestionGroupData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update questions group
	 * @return Observable
	 */
	update(jobQuestionGroupData: any, id: string): Observable<any> {
		return this.http.put(apiPaths.admin.jobQuestions.update.replace('{id}', id), jobQuestionGroupData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * delete questions group
	 * @return Observable
	 */
	delete(id: string, restored: boolean = false): Observable<any> {
		return this.http
			.delete(`${apiPaths.admin.jobQuestions.delete.replace('{id}', id as string)}?_restore=${restored}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
