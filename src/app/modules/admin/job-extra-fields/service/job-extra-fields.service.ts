import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { ExtraFieldsServiceInterface } from '@v2/extra-fields-v2/services/extra-fields-interface.service';
import { JobExtraFieldInput, JobExtraFieldItem, JobExtraFieldsList } from '@shared/models/job-extra-fields.model';

@Injectable({
	providedIn: 'root',
})
export class JobExtraFieldsService implements ExtraFieldsServiceInterface {
	constructor(private http: HttpClient) {}

	/**
	 * get job extra fields group list
	 * @return Observable
	 */
	getAll(filter: { [param: string]: string | number } = {}): Observable<JobExtraFieldsList> {
		return this.http.get(`${apiPaths.admin.jobExtraFields.getAll}`, { params: filter }).pipe(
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
	 * create new job extra field input
	 * @return Observable
	 */
	create(jobExtraFieldItem: JobExtraFieldInput): Observable<JobExtraFieldItem> {
		return this.http.post(apiPaths.admin.jobExtraFields.create, jobExtraFieldItem).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update job extra field input
	 * @return Observable
	 */
	update(jobExtraFieldItem: JobExtraFieldInput, id: string): Observable<JobExtraFieldItem> {
		return this.http.put(apiPaths.admin.jobExtraFields.update.replace('{id}', id), jobExtraFieldItem).pipe(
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
