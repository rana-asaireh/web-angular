import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class StudyMajorsService {
	constructor(private http: HttpClient) {}

	createStudyMajor(name: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.studyMajors.create.replace('{type}', type)}`, {
			name,
			type,
			order,
		});
	}
	updateStudyMajor(id: string, name: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.studyMajors.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
			},
		);
	}

	deleteStudyMajor(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.studyMajors.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
