import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class JobSeekerJobsService {
	constructor(private http: HttpClient) {}

	/**
	 * get all jobs items
	 * @return Observable
	 */
	getJobsList(): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.jobPost}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get job details
	 * @return Observable
	 */
	getJobDetails(id: string | null): Observable<any> {
		return this.http.get(`${apiPaths.jobSeeker.jobDetails.replace('{id}', id as string)}`).pipe(
			map((details: any) => {
				console.log(details);
			}),
		);
	}
}
