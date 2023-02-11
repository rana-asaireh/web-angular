import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { JobExtraFieldItem, JobExtraFieldsList } from '@shared/models/job-extra_fields.model';

@Injectable({
	providedIn: 'root',
})
export class JobExtraFieldsService {
	constructor(private http: HttpClient) {}

	/**
	 * get job extra fields group list
	 * @return Observable
	 */
	getAll(filter: {} = {}): Observable<JobExtraFieldsList> {
		return this.http.get(`${apiPaths.admin.jobExtraFields.getAll}`, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get job extra fields group list
	 * @return Observable
	 */
	findOne(): Observable<JobExtraFieldItem> {
		return this.http.get(`${apiPaths.admin.jobExtraFields.findOne}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get job extra fields group item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<JobExtraFieldItem> {
		return this.http.get(apiPaths.admin.jobExtraFields.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create new job extra fields group
	 * @return Observable
	 */
	create(jobExtraFieldsGroupData: JobExtraFieldItem): Observable<JobExtraFieldItem> {
		return this.http.post(apiPaths.admin.jobExtraFields.create, jobExtraFieldsGroupData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update job extra fields group
	 * @return Observable
	 */
	update(jobExtraFieldsGroupData: JobExtraFieldItem, id: string): Observable<JobExtraFieldItem> {
		return this.http.put(apiPaths.admin.jobExtraFields.update.replace('{id}', id), jobExtraFieldsGroupData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * delete job extra fields group
	 * @return Observable
	 */
	delete(id: string, restored: boolean = false): Observable<any> {
		return this.http
			.delete(`${apiPaths.admin.jobExtraFields.delete.replace('{id}', id as string)}?_restore=${restored}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
