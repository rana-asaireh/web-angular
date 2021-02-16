import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions } from '@shared/models/countries-and-cities.model';
import { UniversitiesList } from '@shared/models/universities.model';
import { FilterStatusOptions } from '@shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class UniversitiesService {
	type = 'jobseeker';
	constructor(private http: HttpClient) {}

	geUniversitiesList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ALL },
		countryId: string,
	): Observable<UniversitiesList> {
		return this.http.get<UniversitiesList>(
			`${apiPaths.admin.dropdownValues.universities.list
				.replace('{country_id}', countryId)
				.replace('{type}', this.type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}`,
		);
	}

	createUniversity(name: string, type: string, order: number, countryId: string): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.universities.create.replace('{type}', type)}`, {
			name,
			type,
			order,
			country_id: countryId,
		});
	}
	updateUniversity(id: string, name: string, type: string, order: number, countryId: string): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.universities.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
				country_id: countryId,
			},
		);
	}

	deleteUniversity(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.universities.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
