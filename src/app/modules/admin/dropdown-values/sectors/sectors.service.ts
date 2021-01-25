import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, SectorsList } from 'src/app/shared/models/sectors.model';

@Injectable({
	providedIn: 'root',
})
export class SectorsService {
	constructor(private http: HttpClient) {}

	getSectorsList(options: FilterOptions, type: string): Observable<SectorsList> {
		return this.http.get<SectorsList>(
			`${apiPaths.admin.dropdownValues.sectors.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.sectors.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.sectors.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.sectors.delete}/${id}`);
	}
}
