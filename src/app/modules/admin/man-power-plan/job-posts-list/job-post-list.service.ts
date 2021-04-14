import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { JobPost } from '@shared/models/job-post.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class JobPostListService {
	constructor(private http: HttpClient) {}

	createWithBasicDetails(data: JobPost): Observable<any> {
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
		let params = new HttpParams();
		params = params.append('page', options?.page || '1');
		if (options.params) {
			const paramsCopy = {};
			for (const param of options.params) {
				// push the params if they are not pushed
				if (!paramsCopy[param.name]) {
					paramsCopy[param.name] = param.value;
					params = params.append(param.name, param.value);
				}
			}
		}
		return this.http.get(`${apiPaths.admin.jobPosting.getAll}`, { params }).pipe(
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

	performAction(id: string, action: string, bodyInfo?: any): Observable<any> {
		let body = {};
		if (bodyInfo) {
			body = bodyInfo;
		}
		return this.http
			.put(`${apiPaths.admin.jobPosting.action.replace('{id}', id).replace('{action}', action)}`, body)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	getAdminById(id: string): Observable<any> {
		const url = `${apiPaths.admin.jobPosting.getAdminById.replace('{id}', id)}`;
		return this.http.get(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteJobPost(id: string): Observable<any> {
		const url = `${apiPaths.admin.jobPosting.delete.replace('{job_post_id}', id)}`;
		return this.http.delete(url).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
