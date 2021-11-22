import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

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
	getRegistrationFormsList(): Observable<any> {
		return this.http.get(`${apiPaths.admin.registrationForm.registrationFormsList}?limit=500`).pipe(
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
		return this.http.delete(apiPaths.admin.fieldsBuilder.removeCustomField.replace('{id}', item)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
