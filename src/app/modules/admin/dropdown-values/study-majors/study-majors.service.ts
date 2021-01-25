import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, StudyMajorsList } from 'src/app/shared/models/study-majors.model';

@Injectable({
	providedIn: 'root',
})
export class StudyMajorsService {
	type = 'jobseeker';

	constructor(private http: HttpClient) {}

	getStudyMajorsList(options: FilterOptions): Observable<StudyMajorsList> {
		return this.http.get<StudyMajorsList>(
			`${apiPaths.admin.dropdownValues.studyMajors.list.replace('{type}', this.type)}&page=${
				options?.page || '1'
			}${options.name ? '&name=' + encodeURIComponent(options.name) : ''}`,
		);
	}
	getStudyMajorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.studyMajors.find}/${id}`);
	}

	createStudyMajor(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.studyMajors.create}`, data);
	}

	deleteStudyMajor(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.studyMajors.delete}/${id}`);
	}
}
