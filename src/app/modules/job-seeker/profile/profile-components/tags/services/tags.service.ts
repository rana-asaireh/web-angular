import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class TagsService {
	constructor(private http: HttpClient) {}
	get(params: {} = {}): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.getTags, { params }).pipe(
			map((data: any) => {
				return data.docs;
			}),
		);
	}
}
