import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class VisaStatusesService {
	constructor(private http: HttpClient) {}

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
