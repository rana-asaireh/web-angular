import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { InternalDatabaseFields } from '@shared/models/internal-database.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class InternalDatabaseService {
	constructor(private http: HttpClient) {}

	updateInternalDatabaseFields(id: string, payload: any): Observable<any> {
		return this.http.put(apiPaths.admin.internalDatabase.update.replace('{id}', id), payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getInternalDatabaseFields(id: string): Observable<InternalDatabaseFields> {
		return this.http.get(apiPaths.admin.internalDatabase.get.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
