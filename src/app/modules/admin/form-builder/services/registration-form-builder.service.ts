import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { FilterStatusOptions } from '@shared/models/user.model';
import { FormGroup } from '@angular/forms';
import { JobSeekerDynamicInput } from '@shared/models/job-seeker-dynamic-field.model';

@Injectable({
	providedIn: 'root',
})
export class RegistrationFormBuilderService {
	constructor(private http: HttpClient) {}

	/**
	 * get registration forms list
	 * @return Observable
	 */
	// TODO:: add type
	getRegistrationFormsList(
		query: { query: string; filter: FilterStatusOptions } = { query: '', filter: FilterStatusOptions.ALL },
	): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.registrationForm.registrationFormsList}?name=${query.query}&status=${query.filter}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * get registration form details
	 * @return Observable
	 */
	// TODO:: add type
	getRegistrationFormDetails(id: string): Observable<any> {
		return this.http.get(apiPaths.admin.registrationForm.registrationFormsList.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * add new registration form
	 * @return Observable
	 */
	// TODO:: change any
	createRegistrationForm(payload: any): Observable<any> {
		return this.http.post(apiPaths.admin.registrationForm.createRegistrationForm, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update registration form
	 * @return Observable
	 */
	updateRegistrationForm(payload: {
		formGroup: FormGroup;
		list: JobSeekerDynamicInput[];
		id: string | undefined;
	}): Observable<any> {
		return this.http
			.put(
				apiPaths.admin.registrationForm.updateRegistrationForm.replace('{id}', payload.id ? payload.id : ''),
				{},
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * update registration form select status
	 * @return Observable
	 */
	updateRegistrationFormSelectStatus(payload: { id: string; action: string }): Observable<any> {
		console.log(payload);

		return this.http
			.put(
				apiPaths.admin.registrationForm.updateRegistrationFormSelectionStatus
					.replace('{id}', payload.id ? payload.id : '')
					.replace('{action}', payload.action),
				{},
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * Delete registration form
	 * @return Observable
	 */
	// TODO:: add type
	deleteRegistrationForm(item: any): Observable<any> {
		return this.http
			.delete(
				`${apiPaths.admin.registrationForm.deleteRegistrationForm.replace(
					'{id}',
					item._id,
				)}?_restore=${!!item.deleted}`,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
