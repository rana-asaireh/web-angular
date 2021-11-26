import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { EmailTemplate } from '@shared/models/email-templates';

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
	 * update email template
	 * @return Observable
	 */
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

	/**
	 * Updates SMS template data
	 */
	updateSms(smsTemplateData: EmailTemplate): Observable<any> {
		return this.http
			.put(
				apiPaths.admin.emailTemplates.updateSms.replace('{id}', smsTemplateData._id as string),
				smsTemplateData,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
