import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { BasicDetails, JobPost } from '@shared/models/job-post.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class JobPostListService {
	constructor(private http: HttpClient) {}

	createWithBasicDetails(data: BasicDetails): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobPosting.createWithBasicDetails}`, data);
	}

	createWithFullDetails(data: JobPost): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobPosting.createWithFullDetails}`, data);
	}
	update(id: string, data: JobPost): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobPosting.update.replace('{job_post_id}', id)}`, data);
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
			options.planned ? options.planned : ''
		}&requested=${options.requested ? options.requested : ''}&published=${
			options.published ? options.published : ''
		}`;
		return this.http.get(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getJobPostById(id: string): Observable<any> {
		const url = `${apiPaths.admin.jobPosting.getItem.replace('{job_post_id}', id)}`;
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
