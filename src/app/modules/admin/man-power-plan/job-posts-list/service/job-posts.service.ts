import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class JobPostsService {
	constructor(private http: HttpClient) {}

	getAll(options: any): Observable<any> {
		return this.http.get(`${apiPaths.admin.jobPosting.getAll}?page=${options?.page || '1'}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
