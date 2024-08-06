import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ExtraField, ExtraFieldValue, ExtraFieldsList } from '@shared/models/extra-field.model';
import { Observable } from 'rxjs';
import { ExtraFieldsServiceInterface } from './extra-fields-interface.service';

@Injectable({
	providedIn: 'root',
})
export class ExtraFieldsService implements ExtraFieldsServiceInterface {
	constructor(private http: HttpClient) {}

	getAll(params: { [key: string]: string | number }, group?: string): Observable<ExtraFieldsList> {
		return this.http.get<ExtraFieldsList>(apiPaths.admin.extraFields.list.replace('{group}', group ?? ''), {
			params,
		});
	}

	create(field: ExtraField, group?: string): Observable<ExtraField> {
		return this.http.post<ExtraField>(apiPaths.admin.extraFields.create.replace('{group}', group || ''), field);
	}

	update(field: ExtraField, id: string, group?: string): Observable<ExtraField> {
		return this.http.put<ExtraField>(
			apiPaths.admin.extraFields.update.replace('{group}', group || '').replace('{id}', id),
			field,
		);
	}

	delete(id: string, restore: boolean, group?: string): Observable<ExtraField> {
		return this.http.delete<ExtraField>(
			apiPaths.admin.extraFields.delete.replace('{group}', group || '').replace('{id}', id),
			{
				params: { _restore: restore },
			},
		);
	}

	getValues(id: string, group: string): Observable<ExtraFieldValue[]> {
		return this.http.get<ExtraFieldValue[]>(
			apiPaths.admin.extraFields.values.replace('{group}', group).replace('{id}', id),
		);
	}

	getItem(id: string, group: string): Observable<ExtraField> {
		return this.http.get<ExtraField>(
			apiPaths.admin.extraFields.getItem.replace('{group}', group).replace('{id}', id),
		);
	}
}
