import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class FunctionalAreasService {
	constructor(private http: HttpClient) {}

	createFunctionalArea(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.functionalAreas.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateFunctionalArea(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.functionalAreas.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteFunctionalArea(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.functionalAreas.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
