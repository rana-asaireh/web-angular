import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FilterStatusOptions } from '@shared/models/user.model';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions, SectorsList } from '@shared/models/sectors.model';

@Injectable({
	providedIn: 'root',
})
export class SectorsService {
	constructor(private http: HttpClient) {}

	getSectorsList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ACTIVE },
		type: string = '',
	): Observable<SectorsList> {
		return this.http.get<SectorsList>(
			`${apiPaths.admin.dropdownValues.sectors.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''} 
			${options.limit ? '&limit=' + options.limit : ''}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.sectors.find}/${id}`);
	}

	createSector(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.sectors.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateSector(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.sectors.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteSector(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.sectors.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
