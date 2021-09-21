import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class ExperienceLevelsService {
	constructor(private http: HttpClient) {}

	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.experienceLevels.find}/${id}`);
	}

	createExperienceLevels(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.experienceLevels.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateExperienceLevels(
		id: string,
		name: string,
		type: string,
		order: number,
		experienceFrom: number,
		experienceTo: number,
	): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.experienceLevels.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
				experience_from: experienceFrom,
				experience_to: experienceTo,
			},
		);
	}

	deleteExperienceLevels(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.experienceLevels.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
