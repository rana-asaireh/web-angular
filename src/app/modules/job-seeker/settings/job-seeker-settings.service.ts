import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { User } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class JobSeekerSettingsService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	/**
	 * Submit a request to change the password
	 * @return Observable
	 */
	changePassword(changePasswordData: any): Observable<any> {
		return this.http.put(apiPaths.auth.changePassword, changePasswordData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
	withdrawConsent(body: { undo: boolean }): Observable<User> {
		return this.http.put<User>(apiPaths.auth.withdrawConsent, body).pipe(
			map((data: User) => {
				const userData = this.currentUserService.getUserData();
				userData.user.consent_withdrawal_date = data.consent_withdrawal_date;
				this.currentUserService.setUserData(userData, true);
				return data;
			}),
		);
	}
}
