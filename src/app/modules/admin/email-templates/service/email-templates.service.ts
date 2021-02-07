import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '../../../../shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class EmailTemplatesService {
	constructor(private http: HttpClient) {}

	/**
	 * get email template list
	 * @return Observable
	 */
	getAll(): Observable<any> {
		return this.http.get(apiPaths.admin.emailTemplates.getAll).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get email template item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<any> {
		return this.http.get(apiPaths.admin.emailTemplates.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update email template
	 * @return Observable
	 */
	update(evaluationFormData: any, id: string | null): Observable<any> {
		return this.http
			.put(apiPaths.admin.emailTemplates.update.replace('{id}', id as string), evaluationFormData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
