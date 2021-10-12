import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions, SkillsList } from '@shared/models/skills.model';
import { ProcessFiltersService } from '../../talent-acquisition/candidate-search/candidates-list/process-filters.service';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class SkillsService {
	constructor(private http: HttpClient, private processFilterService: ProcessFiltersService) {}

	getSkillsList(options: FilterOptions, type: string): Observable<SkillsList> {
		return this.http
			.get<SkillsList>(
				`${apiPaths.admin.dropdownValues.skills.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.startWith ? '&start_with=' + encodeURIComponent(options.startWith) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
			)
			.pipe(
				map((data: any) => {
					const response = this.processFilterService.parseResponse({
						data,
						page: options?.page || 1,
					});
					return response.responseData;
				}),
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
