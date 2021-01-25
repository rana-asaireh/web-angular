import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, EducationLevel, EducationLevelsList } from 'src/app/shared/models/education-levels.model';

@Injectable({
	providedIn: 'root',
})
export class EducationLevelsService {
	constructor(private http: HttpClient) {}

	getEducationLevelsList(options: FilterOptions, type: string): Observable<EducationLevelsList> {
		return this.http.get<EducationLevelsList>(
			`${apiPaths.admin.dropdownValues.educationLevels.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.educationLevels.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.educationLevels.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.educationLevels.delete}/${id}`);
	}
}
