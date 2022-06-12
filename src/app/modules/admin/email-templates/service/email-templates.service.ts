import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { EmailTemplate } from '@shared/models/templates';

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
				return Object.values(data);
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
	 * get email template item by name
	 * @return Observable
	 */
	getItemByName(name: string | null): Observable<any> {
		return this.http.get(apiPaths.admin.emailTemplates.getItemByName.replace('{name}', name as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update email template
	 * @return Observable
	 */

	resetAll(): Observable<any> {
		return this.http.put(apiPaths.admin.emailTemplates.resetAll, {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	resetEmail(email: string): Observable<any> {
		return this.http.put(apiPaths.admin.emailTemplates.resetEmail.replace('{id}', email), {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	update(emailTemplateData: EmailTemplate): Observable<any> {
		return this.http
			.put(
				apiPaths.admin.emailTemplates.update.replace('{id}', emailTemplateData._id as string),
				emailTemplateData,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
