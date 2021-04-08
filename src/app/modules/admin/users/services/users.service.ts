import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions, FilterStatusOptions } from '@shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class UsersService {
	constructor(private http: HttpClient) {}

	getUsersList(options: FilterOptions): Observable<any> {
		return this.http.get(
			`${apiPaths.admin.users.list}?page=${options?.page || '1'}&name=${options?.name || ''}&email=${
				options?.email || ''
			}&status=${options?.status || FilterStatusOptions.ACTIVE}`,
		);
	}
	getUserData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.users.find}/${id}`);
	}

	createUser(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.users.create}`, data);
	}

	updateUser(id: string, data: {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.users.update}/${id}`, data);
	}

	deleteUser(id: string, restored: boolean = false): Observable<any> {
		return this.http.delete(`${apiPaths.admin.users.delete}/${id}?_restore=${restored}`);
	}
	getRolesList(name?: string): Observable<any> {
		let url = apiPaths.admin.roles;
		if (name) {
			url += `?name=${name}`;
		}
		return this.http.get(url);
	}

	getAdminWithRole(role: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.users.find}?role_key=${role}`);
	}
}
