import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '@shared/api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class AuthService {
	httpOptions = {
		headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
	};
	constructor(private http: HttpClient, private currentUser: CurrentUserService) {}

	/**
	 * Submit login request to get user data
	 * @return Observable
	 */
	login(loginData: any): Observable<any> {
		return this.http
			.post(
				apiPaths.auth.login,
				{
					email: loginData.email,
					password: loginData.password,
					token: loginData.token,
				},
				this.httpOptions,
			)
			.pipe(
				map((userData: any) => {
					this.currentUser.setUserData(userData, loginData.rememberMe);
					return userData;
				}),
			);
	}

	/**
	 * Submit email request to rest the account
	 * @return Observable
	 */
	forgetPassword(email: string): Observable<any> {
		return this.http
			.post(
				apiPaths.auth.forgetPassword,
				{
					email,
				},
				this.httpOptions,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * Submit a request to reset the password
	 * @return Observable
	 */
	resetPassword(restPasswordData: any): Observable<any> {
		return this.http
			.put(
				apiPaths.auth.restPassword
					.replace('{id}', restPasswordData.userId)
					.replace('{token}', restPasswordData.token),
				restPasswordData,
				this.httpOptions,
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * Submit a request to reset the password
	 * @return Observable
	 */
	refreshToken(oldToken: string): Observable<any> {
		return this.http
			.post(apiPaths.auth.refreshToken, {
				token: oldToken,
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * Submit a request to confirm account
	 * @return Observable
	 */
	confirmAccount(confirmationToken: string): Observable<any> {
		return this.http.put(apiPaths.auth.confirmation.replace('{id}', confirmationToken), {});
	}

	/**
	 *  Submit a create jobseeker request
	 * @return Observable
	 */
	signupJobseeker(params: {}): Observable<any> {
		return this.http.post(apiPaths.auth.signupJobseeker, params);
	}

	// TODO:: this should be moved to the new registration form module after finishing it
	/**
	 * Get registration form data
	 * @return Observable
	 */
	getRegistrationFormMainData(formId: string): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.getRegistrationFormMainData.replace('{id}', formId));
	}

	microsoftAuth(clientId: string): Observable<{ accessToken: string }> {
		return new Observable(subscribe => {
			const iframe = document.createElement('iframe');
			iframe.setAttribute('style', 'width:0px;height:0px;');
			document.body.append(iframe);
			iframe.src = window.location.origin + '/assets/html/microsoft-login.html';
			iframe.onload = () => {
				const loginWindow: any = iframe.contentWindow;
				loginWindow
					.msauth(clientId)
					.then((res: { accessToken: string }) => {
						iframe.remove();
						subscribe.next(res);
					})
					.catch((error: any) => {
						iframe.remove();
						subscribe.error(error);
					});
			};
		});
	}
}
