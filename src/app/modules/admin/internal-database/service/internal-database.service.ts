import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class InternalDatabaseService {
	constructor(private http: HttpClient) {}

	updateCandidate(payload: any): Observable<any> {
		return this.http.put(apiPaths.admin.internalDatabase.update, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
