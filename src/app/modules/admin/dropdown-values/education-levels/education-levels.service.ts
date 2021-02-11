import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { EducationLevelsList, FilterOptions } from 'src/app/shared/models/education-levels.model';
import { FilterStatusOptions } from '../../../../shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class EducationLevelsService {
	constructor(private http: HttpClient) {}

	getEducationLevelsList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ALL },
		type: string = '',
	): Observable<EducationLevelsList> {
		return this.http.get<EducationLevelsList>(
			`${apiPaths.admin.dropdownValues.educationLevels.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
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
