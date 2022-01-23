import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ExportableField, ExportableFieldsList } from '@shared/models/exportable-fields.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ExportableFieldsService {
	constructor(private http: HttpClient) {}

	getList(params?: { [param: string]: number | string | string[] }): Observable<ExportableFieldsList> {
		return this.http.get<ExportableFieldsList>(`${apiPaths.admin.jobExportableFields.getAll}`, {
			params: {
				...params,
				status: params?.status?.toString() || FilterStatusOptions.ACTIVE,
				page: params?.page?.toString() || '1',
			},
		});
	}

	update(fields: ExportableField[]): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobExportableFields.updateAll}`, { fields });
	}
}
