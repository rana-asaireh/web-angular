import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class TechnicalSettingsService {
	constructor(private http: HttpClient) {}

	setDefaultValues(data: any): Observable<any> {
		return this.http.patch(apiPaths.technical_settings.defaultValues, data).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}
}
