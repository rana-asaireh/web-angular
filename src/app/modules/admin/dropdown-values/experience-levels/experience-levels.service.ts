import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FilterStatusOptions } from '@shared/models/user.model';
import { apiPaths } from '@shared/api-paths';
import { ExperienceLevelsList } from '@shared/models/experience-levels.model';
import { FilterOptions } from '@shared/models/countries-and-cities.model';

@Injectable({
	providedIn: 'root',
})
export class ExperienceLevelsService {
	constructor(private http: HttpClient) {}

	getExperienceLevelsList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ACTIVE },
		type: string,
	): Observable<ExperienceLevelsList> {
		return this.http.get<ExperienceLevelsList>(
			`${apiPaths.admin.dropdownValues.experienceLevels.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}
			${options.limit ? '&limit=' + options.limit : ''}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.experienceLevels.find}/${id}`);
	}

	createExperienceLevels(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.experienceLevels.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateExperienceLevels(
		id: string,
		name: string,
		type: string,
		order: number,
		experienceFrom: number,
		experienceTo: number,
	): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.experienceLevels.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
				experience_from: experienceFrom,
				experience_to: experienceTo,
			},
		);
	}

	deleteExperienceLevels(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.experienceLevels.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
