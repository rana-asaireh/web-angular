import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, MaritalStatusesList } from 'src/app/shared/models/marital.model';

@Injectable({
	providedIn: 'root',
})
export class MaritalStatusesService {
	type = 'jobseeker';

	constructor(private http: HttpClient) {}

	getMaritalStatusesList(options: FilterOptions, type: string): Observable<MaritalStatusesList> {
		return this.http.get<MaritalStatusesList>(
			`${apiPaths.admin.dropdownValues.maritalStatuses.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.maritalStatuses.find}/${id}`);
	}

	createMarital(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.maritalStatuses.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateMarital(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.maritalStatuses.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteMarital(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.maritalStatuses.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
