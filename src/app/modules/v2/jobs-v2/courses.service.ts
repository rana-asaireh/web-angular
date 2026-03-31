import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class CoursesService {
	constructor(private http: HttpClient) {}

	getMyCourses(params = {}): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.getMyCourses}`, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
