import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '@shared/api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { UserData } from '@shared/models/user.model';

@Injectable({
	providedIn: 'root',
})
export class AuthService {
	httpOptions = {
		headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
	};
	msalAuthChannel: BroadcastChannel | null = null;
	msalLoginWindow: any;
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
		try {
			this.msalAuthChannel = new BroadcastChannel('msal');
		} catch (error) {
			console.log(error);
			return new Observable(subscribe => {
				subscribe.error(error);
			});
		}
		if (this.msalLoginWindow) {
			this.msalLoginWindow.close();
		}
		return new Observable(subscribe => {
			this.msalLoginWindow = window.open(window.location.origin + '/assets/html/microsoft-login.html');
			this.msalLoginWindow.onload = () => {
				this.msalLoginWindow.msauth(clientId);
			};
			if (this.msalAuthChannel) {
				this.msalAuthChannel.onmessage = (response: MessageEvent<{ result: boolean; response: any }>) => {
					if (response.data.result) {
						subscribe.next(response.data.response);
					} else {
						subscribe.error(response.data.response);
					}
				};
			}
		});
	}
	linkedinLogin(code: string): Observable<UserData> {
		return this.http.post<UserData>(apiPaths.auth.linkedin, { code }, this.httpOptions).pipe(
			map((userData: UserData) => {
				this.currentUser.setUserData(userData, true);
				return userData;
			}),
		);
	}

	getFacebookInformation(): Observable<{ email?: string; accessToken: string }> {
		return new Observable(subscribe => {
			FB.login(
				(response: any) => {
					if (response.status === 'connected') {
						this.facebookStatus(response.authResponse.accessToken).subscribe(
							() => {
								FB.api('/me?fields=email', (profileInfo: { id: string; email?: string }) => {
									subscribe.next({
										email: profileInfo.email,
										accessToken: response.authResponse.accessToken,
									});
								});
							},
							error => {
								subscribe.error(error);
							},
						);
					} else {
						subscribe.error({ message: "Couldn't connect to facebook" });
					}
				},
				{ scope: 'public_profile,email' },
			);
		});
	}

	facebookLogin(data: { access_token: string; email?: string }): Observable<UserData> {
		return this.http.post<UserData>(apiPaths.auth.facebook, data, this.httpOptions).pipe(
			map((userData: UserData) => {
				if (userData.user.confirmed) {
					this.currentUser.setUserData(userData, true);
				}
				return userData;
			}),
		);
	}

	facebookStatus(accessToken: string): Observable<boolean> {
		return this.http.get(`${apiPaths.auth.facebookStatus}?access_token=${accessToken}`) as Observable<boolean>;
	}
}
