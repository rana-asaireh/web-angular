import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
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

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.genders.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.genders.delete}/${id}`);
	}
}
