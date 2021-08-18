import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FilterStatusOptions } from '@shared/models/user.model';
import { apiPaths } from '@shared/api-paths';
import { EducationLevelsList, FilterOptions } from '@shared/models/education-levels.model';

@Injectable({
	providedIn: 'root',
})
export class EducationLevelsService {
	constructor(private http: HttpClient) {}

	getEducationLevelsList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ACTIVE, max_order: '' },
		type: string = '',
	): Observable<EducationLevelsList> {
		return this.http.get<EducationLevelsList>(
			`${apiPaths.admin.dropdownValues.educationLevels.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}&max_order=${options?.max_order || '12'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	createEducationLevel(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.educationLevels.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateEducationLevel(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.educationLevels.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteEducationLevel(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.educationLevels.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
