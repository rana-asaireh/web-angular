import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, FunctionalAreasList } from 'src/app/shared/models/functional-areas.model';
import { FilterStatusOptions } from '../../../../shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class FunctionalAreasService {
	constructor(private http: HttpClient) {}

	getFunctionalAreasList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ALL },
		type: string = '',
	): Observable<FunctionalAreasList> {
		return this.http.get<FunctionalAreasList>(
			`${apiPaths.admin.dropdownValues.functionalAreas.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
		);
	}

	createFunctionalArea(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.functionalAreas.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateFunctionalArea(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.functionalAreas.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteFunctionalArea(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.functionalAreas.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
