import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, FilterStatusOptions, Role } from 'src/app/shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class RolesService {
	constructor(private http: HttpClient) {}
	get(options: FilterOptions): Observable<any> {
		return this.http.get(
			`${apiPaths.admin.roles}${options?.id ? '/' + options.id : ''}?page=${options?.page || '1'}&status=${
				options?.status || FilterStatusOptions.ACTIVE
			}&name=${options.name || ''}`,
		);
	}
	delete(role: Role): Observable<any> {
		return this.http.delete(`${apiPaths.admin.roles}/${role._id}?undelete=${role.deleted}`);
	}

	create(formData: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.roles}`, formData);
	}

	update(id: string, formData: {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.roles}/${id}`, formData);
	}

	getPermissions(): Observable<any> {
		return this.http.get(`${apiPaths.admin.permissions}`).pipe(
			map((categories: any) => {
				return categories.map((item: any) => {
					return {
						key: item._id,
						label: item._id,
						permissions: item.permissions,
					};
				});
			}),
		);
	}
}
