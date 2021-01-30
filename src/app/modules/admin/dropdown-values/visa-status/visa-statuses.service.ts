import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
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
	createVisaStatus(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.visaStatuses.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateVisaStatus(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.visaStatuses.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteVisaStatus(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.visaStatuses.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
