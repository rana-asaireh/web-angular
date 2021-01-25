import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, FunctionalAreasList } from 'src/app/shared/models/functional-areas.model';

@Injectable({
	providedIn: 'root',
})
export class FunctionalAreasService {
	constructor(private http: HttpClient) {}

	getFunctionalAreasList(options: FilterOptions, type: string): Observable<FunctionalAreasList> {
		return this.http.get<FunctionalAreasList>(
			`${apiPaths.admin.dropdownValues.functionalAreas.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.functionalAreas.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.functionalAreas.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.functionalAreas.delete}/${id}`);
	}
}
