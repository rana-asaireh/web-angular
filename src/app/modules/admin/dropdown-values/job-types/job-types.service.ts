import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ItemsList } from '@ng-select/ng-select/lib/items-list';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions } from '@shared/models/dropdown-values.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class JobTypesService {
	constructor(private http: HttpClient) {}

	getJobTypesList(options: FilterOptions, type: string): Observable<ItemsList> {
		return this.http.get<ItemsList>(
			`${apiPaths.admin.dropdownValues.jobTypes.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	getJobTypesData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.departments.find}/${id}`);
	}

	createJobTypes(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.departments.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateJobTypes(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.departments.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteJobTypes(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.sectors.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
