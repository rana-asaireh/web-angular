import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { ExperienceLevelsList, FilterOptions } from 'src/app/shared/models/experience-levels.model';

@Injectable({
	providedIn: 'root',
})
export class ExperienceLevelsService {
	constructor(private http: HttpClient) {}

	getExperienceLevelsList(options: FilterOptions, type: string): Observable<ExperienceLevelsList> {
		return this.http.get<ExperienceLevelsList>(
			`${apiPaths.admin.dropdownValues.experienceLevels.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.experienceLevels.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.experienceLevels.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.experienceLevels.delete}/${id}`);
	}
}
