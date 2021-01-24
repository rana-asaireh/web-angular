import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class RolesService {
	constructor(private http: HttpClient) {}

	get(filter: {}): Observable<any> {
		return this.http.get(apiPaths.admin.roles, {params: filter});
	}
	delete(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.roles}/${id}`);
	}
}
