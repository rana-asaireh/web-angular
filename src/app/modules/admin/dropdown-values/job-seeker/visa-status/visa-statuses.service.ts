import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, VisaStatusesList } from 'src/app/shared/models/visa-status.model';

@Injectable({
	providedIn: 'root',
})
export class VisaStatusesService {
	type = 'jobseeker';

	constructor(private http: HttpClient) {}

	getVisaStatusesList(options: FilterOptions): Observable<VisaStatusesList> {
		return this.http.get<VisaStatusesList>(
			`${apiPaths.admin.dropdownValues.maritalStatuses.list.replace('{type}', this.type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURI(options.name) : ''}`,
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
