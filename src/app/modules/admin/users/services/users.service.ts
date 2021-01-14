import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, FilterStatusOptions } from '../models/users.models';

@Injectable({
	providedIn: 'root',
})
export class UsersService {
	constructor(private http: HttpClient) {}

	getUsersList(options: FilterOptions): Observable<any> {
		return this.http.get(
			`${apiPaths.admin.users.list}?page=${options?.page || '1'}&email=${options?.email || ''}&status=${
				options?.status || FilterStatusOptions.ACTIVE
			}`,
		);
	}

	deleteUser(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.users.delete}/${id}`);
	}
}
