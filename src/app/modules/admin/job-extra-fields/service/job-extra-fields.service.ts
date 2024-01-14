import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { JobExtraFieldInput, JobExtraFields, JobExtraFieldsGroup } from '@shared/models/job-extra-fields.model';

@Injectable({
	providedIn: 'root',
})
export class JobExtraFieldsService {
	constructor(private http: HttpClient) {}

	/**
	 * get job extra fields group list
	 * @return Observable
	 */
	getAll(params: { [param: string]: string | number } = {}): Observable<JobExtraFields> {
		return this.http.get<JobExtraFields>(`${apiPaths.admin.jobExtraFields.getAll}`, { params });
	}

	/**
	 * get job extra fields group item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<JobExtraFieldsGroup> {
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
	create(jobExtraFieldInput: JobExtraFieldInput): Observable<JobExtraFieldInput> {
		return this.http.post<JobExtraFieldInput>(apiPaths.admin.jobExtraFields.create, jobExtraFieldInput);
	}

	/**
	 * update job extra field input
	 * @return Observable
	 */
	update(jobExtraFieldInput: JobExtraFieldInput, id: string): Observable<JobExtraFieldInput> {
		return this.http.put<JobExtraFieldInput>(
			apiPaths.admin.jobExtraFields.update.replace('{id}', id),
			jobExtraFieldInput,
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
