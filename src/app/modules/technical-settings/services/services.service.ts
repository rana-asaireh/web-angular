import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { SERVICE_GROUPS } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class ServicesService {
	constructor(private http: HttpClient) {}

	getSmsServices(): Observable<any> {
		return this.http.get(apiPaths.technical_settings.services.replace('{group}', SERVICE_GROUPS.SMS_SERVICES)).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}
}
