import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, VisaStatusesList } from 'src/app/shared/models/visa-status.model';

@Injectable({
	providedIn: 'root',
})
export class VisaStatusesService {
	constructor(private http: HttpClient) {}

	getVisaStatusesList(options: FilterOptions, type: string): Observable<VisaStatusesList> {
		return this.http.get<VisaStatusesList>(
			`${apiPaths.admin.dropdownValues.visaStatuses.list.replace('{type}', type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.visaStatuses.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.visaStatuses.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.visaStatuses.delete}/${id}`);
	}
}
