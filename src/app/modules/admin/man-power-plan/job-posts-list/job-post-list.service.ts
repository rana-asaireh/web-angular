import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { BasicDetails } from '@shared/models/job-post.model';
import { Level } from '@shared/models/org-structure';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class JobPostListService {
	constructor(private http: HttpClient) {}

	getLevelControlName(prefix: string, level: SalaryScaleLevel | Level): string {
		return prefix + removeSpaces(level.name) + level.order;
	}

	createWithBasicDetails(data: BasicDetails): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobPosting.createWithBasicDetails}`, data);
	}

	createWithFullDetails(data: BasicDetails): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobPosting.createWithFullDetails}`, data);
	}

	getStatuses(): Observable<any> {
		return this.http.get(apiPaths.admin.jobPosting.getStatuses).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getJobPosts(options: any): Observable<any> {
		const url = `${apiPaths.admin.jobPosting.getAll}?page=${options?.page || '1'}&planned=${
			options.planned ? options.planned + '~' : ''
		}&requested=${options.requested ? options.requested + '~' : ''}`;
		return this.http.get(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	performAction(id: string, action: string): Observable<any> {
		return this.http
			.put(`${apiPaths.admin.jobPosting.action.replace('{id}', id).replace('{action}', action)}`, {})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
