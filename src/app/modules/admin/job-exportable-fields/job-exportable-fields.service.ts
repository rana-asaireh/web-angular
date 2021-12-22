import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions } from '@shared/models/dropdown-values.model';
import { ExportableField, ExportableFieldsList } from '@shared/models/exportable-fields.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ExportableFieldsService {
	constructor(private http: HttpClient) {}

	getList(options: FilterOptions): Observable<ExportableFieldsList> {
		return this.http.get<ExportableFieldsList>(
			`${apiPaths.admin.jobExportableFields.getAll}?page=${options?.page || '1'} 
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.sortBy ? '&sort=' + encodeURIComponent(options.sortBy) : 'order'}
			&limit=1000`,
		);
	}

	update(fields: ExportableField[]): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobExportableFields.updateAll}`, { fields });
	}
}
