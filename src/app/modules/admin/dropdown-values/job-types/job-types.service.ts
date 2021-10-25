import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class JobTypesService {
	constructor(private http: HttpClient) {}

	createJobTypes(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.departments.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
}
