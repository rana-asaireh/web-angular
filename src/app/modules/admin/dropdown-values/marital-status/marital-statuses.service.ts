import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, MaritalStatusesList } from 'src/app/shared/models/marital.model';

@Injectable({
	providedIn: 'root',
})
export class MaritalStatusesService {
	type = 'jobseeker';

	constructor(private http: HttpClient) {}

	getMaritalStatusesList(options: FilterOptions, type: string): Observable<MaritalStatusesList> {
		return this.http.get<MaritalStatusesList>(
			`${apiPaths.admin.dropdownValues.maritalStatuses.list.replace('{type}', type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}${
				options.status ? '&status=' + encodeURIComponent(options.status) : ''
			}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.maritalStatuses.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.maritalStatuses.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.maritalStatuses.delete}/${id}`);
	}
}
