import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class JobsServiceService {
	constructor(private http: HttpClient) {}

	getJobs(): Observable<any> {
		return this.http.get(`${apiPaths.admin.jobPosting.getAll}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
