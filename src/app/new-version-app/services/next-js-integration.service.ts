import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { UserData } from '@shared/models/user.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class NextJsIntegrationService {
	constructor(private http: HttpClient) {}

	setCookie({ cookieName, cookieValue }: { cookieName: string; cookieValue: any }): Observable<any> {
		return this.http.post(
			apiPaths.nextJsIntegration.cookie,
			{ cookieName, cookieValue: JSON.stringify(cookieValue) },
			{ withCredentials: true },
		);
	}

	getCookie({ cookieName }: { cookieName: string }): Observable<any> {
		return this.http.get(apiPaths.nextJsIntegration.cookie, {
			params: { cookieName },
			withCredentials: true,
			headers: {
				'Cache-Control': 'no-cache',
				Pragma: 'no-cache',
			},
		});
	}

	deleteCookie({ cookieName }: { cookieName: string }): Observable<any> {
		return this.http.delete(apiPaths.nextJsIntegration.cookie, {
			params: { cookieName },
			withCredentials: true,
		});
	}

	setCurrentUserCookie({
		userData,
		rememberMe = false,
	}: {
		userData: UserData;
		rememberMe: boolean;
	}): Observable<void> {
		const { token, refresh_token, user } = userData;
		const {
			_id: id,
			email,
			first_name,
			last_name,
			full_name,
			profile_picture,
			type,
			completed,
			login_source,
		} = user;
		return this.setCookie({
			cookieName: 'CURRENT_USER',
			cookieValue: {
				_id: id,
				email,
				first_name,
				last_name,
				full_name,
				profile_picture,
				type,
				accessToken: token,
				refreshToken: refresh_token,
				completed,
				rememberMe,
				login_source,
			},
		});
	}
}
