import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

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
		// return of([this.user, this.user]);
		return this.http.get('http://localhost:8001/admins');
	}
}
