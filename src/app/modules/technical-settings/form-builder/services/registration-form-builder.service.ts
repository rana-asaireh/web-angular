import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { FilterStatusOptions } from '@shared/models/user.model';
import { RegistrationForm } from '@shared/models/registration-form.model';

@Injectable({
	providedIn: 'root',
})
export class RegistrationFormBuilderService {
	constructor(private http: HttpClient) {}

	/**
	 * get registration forms list
	 * @return Observable
	 */
	getRegistrationFormsList(
		query: { query: string; filter: FilterStatusOptions } = { query: '', filter: FilterStatusOptions.ALL },
	): Observable<RegistrationForm[]> {
		return this.http
			.get(
				`${apiPaths.admin.registrationForm.registrationFormsList}?name=${decodeURIComponent(
					query.query,
				)}&status=${query.filter}`,
			)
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
	getRegistrationFormDetails(id: string): Observable<RegistrationForm> {
		return this.http.get(apiPaths.admin.registrationForm.registrationFormDetails.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * add new registration form
	 * @return Observable
	 */
	createRegistrationForm(payload: RegistrationForm): Observable<RegistrationForm> {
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
	updateRegistrationForm(payload: RegistrationForm): Observable<RegistrationForm> {
		return this.http
			.put(apiPaths.admin.registrationForm.updateRegistrationForm.replace('{id}', payload._id), payload)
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
	updateRegistrationFormSelectStatus(payload: {
		id: string;
		action: string;
		list: RegistrationForm[];
	}): Observable<RegistrationForm> {
		return this.http
			.put(
				apiPaths.admin.registrationForm.updateRegistrationFormSelectionStatus
					.replace('{id}', payload.id ? payload.id : '')
					.replace('{action}', payload.action),
				payload.list,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * reorder registration forms
	 * @return Observable
	 */
	reorderRegistrationForms(payload: RegistrationForm[]): Observable<RegistrationForm> {
		return this.http.put(apiPaths.admin.registrationForm.reorderRegistrationForms, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * Delete registration form
	 * @return Observable
	 */
	deleteRegistrationForm(item: RegistrationForm): Observable<RegistrationForm> {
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

	copyRegistrationForm(id: string): Observable<RegistrationForm> {
		return this.http.put<RegistrationForm>(
			apiPaths.admin.registrationForm.copyRegistrationForm.replace('{id}', id),
			{},
		);
	}
}
