import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions, StudyMajorsList } from '@shared/models/study-majors.model';
import { FilterStatusOptions } from '@shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class StudyMajorsService {
	constructor(private http: HttpClient) {}

	getStudyMajorsList(
		options: FilterOptions = { page: 1, name: '', status: FilterStatusOptions.ACTIVE },
		type: string,
	): Observable<StudyMajorsList> {
		return this.http.get<StudyMajorsList>(
			`${apiPaths.admin.dropdownValues.studyMajors.list.replace('{type}', type)}&page=${options?.page || '1'}${
				options.name ? '&name=' + encodeURIComponent(options.name) : ''
			}${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}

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
