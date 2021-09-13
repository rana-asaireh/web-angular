import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class MaritalStatusesService {
	constructor(private http: HttpClient) {}

	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.maritalStatuses.find}/${id}`);
	}

	createMarital(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.maritalStatuses.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateMarital(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.maritalStatuses.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteMarital(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.maritalStatuses.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
