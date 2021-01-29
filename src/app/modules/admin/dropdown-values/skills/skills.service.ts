import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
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
	createStatus(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.skills.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateStatus(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.skills.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteStatus(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.skills.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
