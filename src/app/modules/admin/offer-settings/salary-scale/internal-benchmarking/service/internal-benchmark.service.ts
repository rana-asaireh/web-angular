import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '../../../../../../shared/api-paths';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class InternalBenchmarkService {
	constructor(private http: HttpClient) {}

	getAll(options: any): Observable<any> {
		return this.http.get(`${apiPaths.admin.internalBenchmarking.getAll}?page=${options?.page || '1'}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
