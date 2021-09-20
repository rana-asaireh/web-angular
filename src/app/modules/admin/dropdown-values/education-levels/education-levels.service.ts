import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class EducationLevelsService {
	constructor(private http: HttpClient) {}

	updateEducationLevel(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.educationLevels.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteEducationLevel(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.educationLevels.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
