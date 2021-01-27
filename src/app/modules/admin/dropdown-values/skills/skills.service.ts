import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, SkillsList } from 'src/app/shared/models/skills.model';

@Injectable({
	providedIn: 'root',
})
export class SkillsService {
	constructor(private http: HttpClient) {}

	getSkillsList(options: FilterOptions, type: string): Observable<SkillsList> {
		return this.http.get<SkillsList>(
			`${apiPaths.admin.dropdownValues.skills.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.startWith ? '&start_with=' + encodeURIComponent(options.startWith) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.skills.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.skills.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.skills.delete}/${id}`);
	}
}
