import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, FilterStatusOptions, Role } from 'src/app/shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class RolesService {
	constructor(private http: HttpClient) {}

	get(options: FilterOptions): Observable<any> {
		return this.http.get(
			`${apiPaths.admin.roles}?page=${options?.page || '1'}&status=${
				options?.status || FilterStatusOptions.ACTIVE
			}&name=${options.name || ''}`,
		);
	}
	delete(role: Role): Observable<any> {
		return this.http.delete(`${apiPaths.admin.roles}/${role._id}?undelete=${role.deleted}`);
	}
}
