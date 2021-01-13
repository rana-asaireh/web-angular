import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class UsersService {
	user = {
		firstName: 'Abdulruhman',
		lastName: 'Abumousa',
		phoneNumber: '+970 597 41 0077',
		lastActive: 'Last active on 20 October, 2020 at 3:45PM',
		email: 'aabumousa@bloovo.com',
		roles: [
			{
				roleTitle: 'Interviewer',
			},
			{
				roleTitle: 'Interviewer',
			},
		],
	};
	constructor(private http: HttpClient) {}

	getUsersList(): Observable<any> {
		return this.http.get(apiPaths.admin.users.list);
	}

	deleteUser(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.users.delete}/${id}`);
	}
}
