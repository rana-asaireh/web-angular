import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ExportableField, IncludedExecludedFieldsList } from '@shared/models/exportable-fields.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ExportableFieldsService {
	constructor(private http: HttpClient) {}

	getList(params?: { [param: string]: number | string | string[] }): Observable<IncludedExecludedFieldsList> {
		return this.http.get<IncludedExecludedFieldsList>(`${apiPaths.admin.exportableFields.getAll}`, {
			params: {
				...params,
				status: params?.status?.toString() || FilterStatusOptions.ACTIVE,
				page: params?.page?.toString() || '1',
			},
		});
	}

	update(fields: ExportableField[]): Observable<any> {
		return this.http.put(`${apiPaths.admin.exportableFields.updateAll}`, { fields });
	}
}
