import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { ExtraFieldsServiceInterface } from '@v2/extra-fields-v2/services/extra-fields-interface.service';
import { ExtraFieldsList } from '@shared/models/extra-field.model';

@Injectable({
	providedIn: 'root',
})
export class JobExtraFieldsService implements ExtraFieldsServiceInterface {
	constructor(private http: HttpClient) {}

	/**
	 * get job extra fields group list
	 * @return Observable
	 */
	getAll(filter: { [param: string]: string | number } = {}): Observable<ExtraFieldsList> {
		return this.http.get(`${apiPaths.admin.jobExtraFields.getAll}`, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
