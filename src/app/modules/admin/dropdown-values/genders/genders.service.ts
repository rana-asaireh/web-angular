import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, GendersList } from 'src/app/shared/models/genders.model';

@Injectable({
	providedIn: 'root',
})
export class GendersService {
	constructor(private http: HttpClient) {}

	getGendersList(options: FilterOptions, type: string): Observable<GendersList> {
		return this.http.get<GendersList>(
			`${apiPaths.admin.dropdownValues.genders.list.replace('{type}', type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.genders.find}/${id}`);
	}

	createGender(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.genders.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateGender(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.genders.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteGender(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.genders.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
