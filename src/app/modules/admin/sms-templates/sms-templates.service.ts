import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { SmsTemplate } from '@shared/models/templates';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class SmsTemplatesService {
	constructor(private http: HttpClient) {}

	/**
	 * Updates SMS template data
	 */
	update(smsTemplateData: SmsTemplate): Observable<SmsTemplate> {
		return this.http
			.put(apiPaths.admin.smsTemplates.update.replace('{id}', smsTemplateData._id as string), smsTemplateData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
