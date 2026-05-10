import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { apiPaths } from '@shared/api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import {
	ConsestUserPravicy,
	CryptoSettings,
	EncryptedUserData,
	UaePassUser,
	User,
	UserData,
	ConfirmedUserPravicy,
} from '@shared/models/user.model';
import { ActiveService, ServiceProvider } from '@shared/models/service-provider.model';
import { AuthConfig, OAuthService } from 'angular-oauth2-oidc';
import { LoginData } from '@shared/models/login-data';
import { VerifyMfaData } from '@shared/models/verify-mfa-data';
import * as crypto from 'crypto';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { InactivityService } from '@shared/services/inactivity.service';
import { SocketService } from '@shared/services/socket/socket.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { GenerateAccessTokenResponse } from '@shared/models/virtual-meeting-platforms-integration.model';
import {
	LOGIN_PROVIDERS,
	REGISTRARTION_REDIRECT_ROUTE,
	SUPPRESS_ERRORS_FLAG,
	SWITCH_TO_DELEGATED_USER_DELAY,
} from '@shared/constants/general';
import { GOOGLE_MEET_AUTH_URL, GOOGLE_MEET_REDIRECTION_URL } from '@shared/constants/google-meet-auth';
import { ApiResponse } from '@shared/models/api-response';
import { NextJsIntegrationService } from '@new-version-app/services/next-js-integration.service';
import { isRememberMe } from '@shared/utilities/helpers';
import { GlobalSyncService } from '@shared/services/global-sync.service';
import { NEW_VERSION_ROUTES_MAPPER } from '@new-version-app/constants/routes.constants';

@Injectable({
	providedIn: 'root',
})
export class AuthService {
	websiteSettings!: WebsiteSettings;
	httpOptions = {
		headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
	};
	msalAuthChannel: BroadcastChannel | null = null;
	msalLoginWindow: any;
	zoomChannel: BroadcastChannel | null = null;
	zoomLoginWindow: WindowProxy | null = null;
	webexChannel: BroadcastChannel | null = null;
	webexLoginWindow: WindowProxy | null = null;
	googleMeetChannel: BroadcastChannel | null = null;
	googleMeetLoginWindow: WindowProxy | null = null;
	oAuthService!: OAuthService;
	translateService!: TranslateService;

	constructor(
		private http: HttpClient,
		private currentUser: CurrentUserService,
		private injector: Injector,
		private socketService: SocketService,
		private localStorageService: LocalStorageService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private inactivityService: InactivityService,
		private toastService: ToastService,
		private nextJsIntegrationService: NextJsIntegrationService,
		private globalSync: GlobalSyncService,
		private activatedRoute: ActivatedRoute,
	) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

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
					uae_pass_token: loginData.uae_pass_token,
				},
				this.httpOptions,
			)
			.pipe(
				map((userData: any) => {
					userData = this.prepareUserData(userData);
					return { userData, rememberMe: loginData.rememberMe };
				}),
			);
	}

	adminLogin(loginData: {
		email: string;
		password: string;
		rememberMe: boolean;
		token: string;
	}): Observable<{ userData: UserData; rememberMe: boolean }> {
		return this.http
			.post<UserData>(
				apiPaths.auth.adminLogin,
				{
					email: loginData.email,
					password: loginData.password,
					token: loginData.token,
				},
				this.httpOptions,
			)
			.pipe(
				map((userData: UserData) => {
					userData = this.prepareUserData(userData);
					return { userData, rememberMe: loginData.rememberMe };
				}),
			);
	}

	/**
	 * Submit email request to rest the account
	 * @return Observable
	 */
	forgetPassword(forgetPasswordFormData: { emailType: string; email: string; token: string }): Observable<any> {
		return this.http
			.post(
				apiPaths.auth.forgetPassword,
				{
					email: forgetPasswordFormData.email,
					emailType: forgetPasswordFormData.emailType,
					token: forgetPasswordFormData.token,
				},
				this.httpOptions,
			)
			.pipe(
				map((result: any) => {
					return result;
				}),
			);
	}

	validateResetPassword({ id, token }: { id: string; token: string }): Observable<{ result: boolean }> {
		return this.http.get<{ result: boolean }>(
			apiPaths.auth.restPassword.replace('{id}', id).replace('{token}', token),
		);
	}

	/**
	 * Submit a request to reset the password
	 * @return Observable
	 */
	resetPassword(restPasswordData: any): Observable<ApiResponse> {
		const { userId, token, withLogOut } = restPasswordData;
		let url = apiPaths.auth.restPassword.replace('{id}', userId).replace('{token}', token);
		// If an unusual login is detected, a reset email link will sent to the user with flag with_logout=true to logout from all sessions
		if (withLogOut) {
			url += '&with_logout=true';
		}
		return this.http.put(url, restPasswordData, this.httpOptions).pipe(
			map((data: ApiResponse) => {
				return data;
			}),
		);
	}

	/**
	 * Submit a request to reset the password
	 * @return Observable
	 */
	refreshToken(oldToken: string, refresh_token: string): Observable<any> {
		return this.http
			.post(apiPaths.auth.refreshToken, {
				token: oldToken,
				refresh_token,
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
	signupJobseeker(params: any): Observable<User | UserData> {
		return this.http.post<User | EncryptedUserData>(apiPaths.auth.signupJobseeker, params).pipe(
			map((user: User | EncryptedUserData) => {
				if ('token' in user && user.token) {
					const userData = this.prepareUserData(user);
					this.currentUser.setUserData(userData, true);
					return userData;
				} else {
					return user as User;
				}
			}),
		);
	}

	signupEmployer(params: any): Observable<any> {
		return this.http.post(apiPaths.auth.signupEmployer, params);
	}
	// TODO:: this should be moved to the new registration form module after finishing it
	/**
	 * Get registration form data
	 * @return Observable
	 */
	getRegistrationFormMainData(formId: string): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.getRegistrationFormMainData.replace('{id}', formId));
	}

	microsoftAuth({
		authority,
		clientId,
	}: {
		authority: string;
		clientId: string;
	}): Observable<{ accessToken: string }> {
		try {
			this.msalAuthChannel = new BroadcastChannel('msal');
		} catch (error) {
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
				this.msalLoginWindow.msauth(clientId, authority || '');
			};
			if (this.msalAuthChannel) {
				this.msalAuthChannel.onmessage = (response: MessageEvent<{ result: boolean; response: any }>) => {
					if (response.data.result) {
						subscribe.next(response.data.response);
					} else {
						subscribe.error(response.data.response);
					}
					this.msalAuthChannel?.close();
				};
			}
		});
	}

	zoomAuth({ clientId }: { clientId: string }): Observable<string> {
		try {
			this.zoomChannel = new BroadcastChannel('zoom');
		} catch (error) {
			return new Observable(subscribe => {
				subscribe.error(error);
			});
		}
		if (this.zoomLoginWindow) {
			this.zoomLoginWindow.close();
		}
		return new Observable(subscribe => {
			this.zoomLoginWindow = window.open(
				`https://zoom.us/oauth/authorize?response_type=code&client_id=${clientId}&redirect_uri=${window.location.origin}/assets/html/redirect.html`,
			);
			if (this.zoomChannel) {
				this.zoomChannel.onmessage = (response: MessageEvent) => {
					if (response.data) {
						subscribe.next(response.data);
					} else {
						subscribe.error('interview.there_is_a_problem_with_zoom_code');
					}
					this.zoomChannel?.close();
				};
			} else {
				subscribe.error('interview.there_is_a_problem_with_zoom_code');
			}
		});
	}

	webexAuth({ client_id, scope }: { client_id: string; scope: string }): Observable<string> {
		try {
			this.webexChannel = new BroadcastChannel('webex');
		} catch (error) {
			return new Observable(subscribe => {
				subscribe.error(error);
			});
		}
		if (this.webexLoginWindow) {
			this.webexLoginWindow.close();
		}
		return new Observable(subscribe => {
			const encodeRedirectUri = encodeURI(`${window.location.origin}/assets/html/webex-login.html`);
			const encodeScope = encodeURI(`${scope} spark:kms`);
			this.webexLoginWindow = window.open(
				`https://webexapis.com/v1/authorize?client_id=${client_id}&response_type=code&redirect_uri=${encodeRedirectUri}&scope=${encodeScope}`,
			);
			if (this.webexChannel) {
				this.webexChannel.onmessage = (response: MessageEvent) => {
					if (response.data) {
						subscribe.next(response.data);
					} else {
						subscribe.error('interview.there_is_a_problem_with_webex');
					}
					this.webexChannel?.close();
				};
			}
		});
	}

	sendWebexCodeAuth({
		webexCode,
	}: {
		webexCode: string;
	}): Observable<{
		data: GenerateAccessTokenResponse;
	}> {
		return this.http
			.post<{
				data: GenerateAccessTokenResponse;
			}>(apiPaths.auth.sendWebexCodeAuth, {
				code: webexCode,
				redirect_uri: `${window.location.origin}/assets/html/webex-login.html`,
			})
			.pipe(data => {
				return data;
			});
	}

	linkedinLogin(code: string): Observable<UserData> {
		return this.http.post<UserData>(apiPaths.auth.linkedin, { code }, this.httpOptions).pipe(
			map((userData: UserData) => {
				userData = this.prepareUserData(userData);
				this.currentUser.setUserData(userData, true, true, () => this.currentUser.pushLoginEventToDataLayer());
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
							(user: User) => {
								if (user) {
									subscribe.next({
										email: user.email,
										accessToken: response.authResponse.accessToken,
									});
								} else {
									FB.api('/me?fields=email', (profileInfo: { id: string; email?: string }) => {
										subscribe.next({
											email: profileInfo.email,
											accessToken: response.authResponse.accessToken,
										});
									});
								}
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
				userData = this.prepareUserData(userData);
				if (userData.user.confirmed) {
					this.currentUser.setUserData(userData, true, true, () =>
						this.currentUser.pushLoginEventToDataLayer(),
					);
				}
				return userData;
			}),
		);
	}

	/**
	 * Checks if the user already exists in our system
	 *
	 * @param accessToken Facebook access token
	 * @returns Observable
	 */
	facebookStatus(accessToken: string): Observable<User> {
		return this.http.get<User>(`${apiPaths.auth.facebookStatus}?access_token=${accessToken}`);
	}

	getSsoAccessToken({ ssoProvider }: { ssoProvider: ActiveService }): Observable<string | null> {
		if (ssoProvider.required_fields?.use_backend_for_token_generation) {
			const { code } = this.activatedRoute.snapshot.queryParams;
			if (!code) {
				return of(null);
			}
			const code_verifier = sessionStorage.getItem('PKCE_verifier') || localStorage.getItem('PKCE_verifier');
			return this.http
				.post<{ access_token: string }>(`${apiPaths.auth.ssoTokenGeneration}`, {
					code,
					code_verifier,
				})
				.pipe(map(({ access_token }) => access_token));
		} else {
			return new Observable(subscriber => {
				this.oAuthService
					.tryLogin()
					.then(() => {
						subscriber.next(this.oAuthService?.getAccessToken());
					})
					.catch(err => {
						subscriber.error(err);
					});
			});
		}
	}

	/**
	 * Retrieves the token and sends it to backend to process SSO login token
	 *
	 * @returns Logged in user
	 */
	ssoLogin({
		ssoProvider,
		websiteSettings,
	}: {
		ssoProvider: ActiveService;
		websiteSettings: WebsiteSettings;
	}): Observable<UserData | null> {
		return new Observable(subscriber => {
			this.getSsoAccessToken({ ssoProvider }).subscribe(
				(accessToken: string | null) => {
					if (!accessToken) {
						subscriber.next(null);
						return;
					}

					const ssoLoginMethod = websiteSettings.allowed_login_methods?.find(
						({ method }) => method === LOGIN_PROVIDERS.SSO,
					);
					if (ssoLoginMethod?.user_types?.length === 1) {
						this.submitSsoLoginRequest({ accessToken }).subscribe(
							userData => subscriber.next(userData),
							error => subscriber.error(error),
						);
					} else {
						this.ssoUserExists({ accessToken }).subscribe(
							(userExists: Boolean) => {
								if (userExists) {
									this.submitSsoLoginRequest({ accessToken }).subscribe(
										userData => subscriber.next(userData),
										error => subscriber.error(error),
									);
								} else {
									this.router.navigate(['/auth/sso/signup'], {
										queryParams: {
											accessToken,
										},
									});
								}
							},
							error => subscriber.error(error),
						);
					}
				},
				error => {
					subscriber.error(error);
				},
			);
		});
	}

	submitSsoLoginRequest({ accessToken, userType }: { accessToken: string; userType?: string }): Observable<UserData> {
		return this.http
			.post<UserData>(
				apiPaths.auth.ssoLogin,
				{ access_token: accessToken, user_type: userType },
				this.httpOptions,
			)
			.pipe(
				map((prepareUserData: UserData) => {
					if (prepareUserData?.token) {
						prepareUserData = this.prepareUserData(prepareUserData);
						this.currentUser.setUserData(prepareUserData, true, true, () =>
							this.currentUser.pushLoginEventToDataLayer(),
						);
					}
					return prepareUserData;
				}),
			);
	}

	/**
	 * Checks if the current user exists in the database
	 *
	 * @returns Boolean
	 */
	ssoUserExists({ accessToken }: { accessToken: string }): Observable<Boolean> {
		return this.http.post<Boolean>(apiPaths.auth.ssoCheck, { access_token: accessToken });
	}

	configureSso({ ssoProvider }: { ssoProvider: ActiveService }): void {
		if (!this.oAuthService) {
			this.oAuthService = this.injector.get(OAuthService);
		}

		const authCodeFlowConfig: AuthConfig = {
			issuer: ssoProvider.required_fields.issuer,
			redirectUri:
				window.location.origin +
				`/auth/${
					this.websiteSettingsService.getWebsiteSettings()?.separate_users_login_enabled ? 'admin/' : ''
				}sso`,
			clientId: ssoProvider.required_fields.client_id,
			responseType: 'code',
			scope: ssoProvider.required_fields.scope || 'openid profile email offline_access api',
			showDebugInformation: true,
			strictDiscoveryDocumentValidation: false,
			loginUrl: ssoProvider.required_fields.login_url,
			logoutUrl: ssoProvider.required_fields.logout_url,
			skipIssuerCheck: true,
			requireHttps: false,
			postLogoutRedirectUri: ssoProvider.required_fields.post_logout_redirect_url,
		};
		this.oAuthService.configure(authCodeFlowConfig);
	}

	/**
	 * Initialize the SSO configuration
	 * @param ssoProvider SSO Provider
	 * @returns Observable
	 */
	initSso(ssoProvider: ActiveService): Observable<void> {
		this.configureSso({ ssoProvider });
		return new Observable(subscriber => {
			this.oAuthService
				.loadDiscoveryDocument()
				.then(() => {
					subscriber.next();
				})
				.catch(error => {
					subscriber.error(error);
				});
		});
	}

	ssoLogout({ ssoProvider }: { ssoProvider: ActiveService }): void {
		this.configureSso({ ssoProvider });
		this.oAuthService.logOut();
	}

	/**
	 * Redirects to the SSO login screen to start with the login process
	 */
	loginToSSO(): void {
		this.oAuthService.initImplicitFlow();
	}

	/**
	 * checks mfa if enabled
	 * @return Observable
	 */
	checkMultiFactorAuthentication(loginData: LoginData): Observable<any> {
		return this.http.post(
			apiPaths.auth.checkMultiFactorAuthentication,
			{
				email: loginData.email,
				password: loginData.password,
				mfa: loginData.mfa,
			},
			this.httpOptions,
		);
	}

	/**
	 * verifies mfa
	 * @return Observable
	 */
	verifyCode(verifyData: VerifyMfaData): Observable<any> {
		return this.http.put(
			apiPaths.auth.checkMultiFactorAuthentication,
			{
				id: verifyData.user_id,
				code: verifyData.formGroup.multi_factor_authentication_code,
				token: verifyData.token,
			},
			this.httpOptions,
		);
	}
	/**
	 * disable multiFactor authentication
	 * @return Observable
	 */
	disableMultiFactorAuthentication(verifyData: VerifyMfaData): Observable<any> {
		return this.http.put(
			apiPaths.auth.disableMultiFactorAuthentication,
			{
				id: verifyData.user_id,
				code: verifyData.formGroup.multi_factor_authentication_code,
			},
			this.httpOptions,
		);
	}
	/**
	 * enable multiFactor authentication
	 * @return Observable
	 */
	enableMultiFactorAuthentication(userData: { user: User }): Observable<any> {
		return this.http.put(
			apiPaths.auth.enableMultiFactorAuthentication,
			{
				user: userData.user,
			},
			this.httpOptions,
		);
	}

	/**
	 * Submit a request to reset multi factor authentication
	 * @return Observable
	 */
	resetMultiFactorAuthentication(restPasswordData: { userId: string | null; token: string | null }): Observable<any> {
		if (restPasswordData.userId && restPasswordData.token) {
			return this.http
				.put(
					apiPaths.auth.resetMultiFactorAuthentication
						.replace('{id}', restPasswordData.userId)
						.replace('{token}', restPasswordData.token),
					this.httpOptions,
				)
				.pipe(
					map((data: any) => {
						return data;
					}),
				);
		} else {
			return throwError(new Error('userId and token is not valid'));
		}
	}

	sendZoomCodeAuth(
		zoomCode: string,
	): Observable<{ data: { access_token: string; token_type: string; expires_in: number; scope: string } }> {
		return this.http
			.post<{ data: { access_token: string; token_type: string; expires_in: number; scope: string } }>(
				apiPaths.auth.sendZoomCodeAuth,
				{
					code: zoomCode,
					redirect_uri: `${window.location.origin}/assets/html/redirect.html`,
				},
			)
			.pipe(data => {
				return data;
			});
	}

	// Decryption for the incoming user data after login
	decrypt(text: any) {
		const algorithm = 'aes-256-ctr';
		const ENCRYPTION_KEY = Buffer.from('FoCKvdLslUuB4y3EZlKate7XGottHski1LmyqJHvUhs=', 'base64');
		const textParts = text.split(':');
		const iv = Buffer.from(textParts.shift(), 'hex');
		const encryptedText = Buffer.from(textParts.join(':'), 'hex');
		const decipher = crypto.createDecipheriv(algorithm, ENCRYPTION_KEY, iv);
		let decrypted = decipher.update(encryptedText);
		decrypted = Buffer.concat([decrypted, decipher.final()]);
		return decrypted.toString();
	}

	//Prepare the data after recieve the token and load as how the system need the data recieved
	prepareUserData(data: any): UserData {
		data.user = JSON.parse(this.decrypt(data.user));
		return data;
	}

	/**
	 * verifies mfa code that is sent in email.
	 * @return Observable
	 */
	verifyMFAEmailCode(verifyData: { id: string; code: string; token: string }): Observable<any> {
		return this.http.put(
			apiPaths.auth.verifyMultiFactorAuthenticationThroughEmailCode,
			{
				id: verifyData.id,
				code: verifyData.code,
				token: verifyData.token,
			},
			this.httpOptions,
		);
	}

	/**
	 * Resend MFA code for user through email.
	 * @return Observable
	 */
	resendMultiFactorAuthentication(data: { user_id: string }): Observable<any> {
		if (data.user_id) {
			return this.http.get(
				apiPaths.auth.resendMultiFactorAuthenticationEmailCode.replace('{user_id}', data.user_id),
				this.httpOptions,
			);
		} else {
			return throwError(new Error('userId and token is not valid'));
		}
	}

	uaePassLogin(code: string): Observable<UserData | UaePassUser> {
		return this.http
			.post<EncryptedUserData | UaePassUser>(apiPaths.auth.uaePassLogin, { code })
			.pipe(
				map((encryptedUserData?: EncryptedUserData | UaePassUser) => {
					if (encryptedUserData && 'user' in encryptedUserData && encryptedUserData.user) {
						const userData = this.prepareUserData(encryptedUserData);
						this.currentUser.setUserData(userData, true, true, () =>
							this.currentUser.pushLoginEventToDataLayer(),
						);
						return userData;
					} else {
						return encryptedUserData as UaePassUser;
					}
				}),
			);
	}

	uaePassLogout(websiteSettings: WebsiteSettings): void {
		window.location.href = `${websiteSettings.uae_pass_settings?.required_fields?.url}/idshub/logout?redirect_uri=${window.location.origin}/auth`;
	}

	onLoginPassed(returnUrl?: string): void {
		this.socketService.initializeSocket();
		this.translateService = this.injector.get(TranslateService);
		const sessionStorageRouteToRedirect = this.localStorageService.getSessionStorageItem('routeToRedirect');
		const urlParams = new URLSearchParams(window.location.search);
		const routeToRedirect = returnUrl || urlParams.get('routeToRedirect') || sessionStorageRouteToRedirect;
		this.websiteSettingsService
			.loadWebsiteSettings()
			.subscribe(
				({
					token_expiry_time: expiredTokenTime,
					token_refresh_enabled: isHandleTokenRefresh,
				}: WebsiteSettings) => {
					if (isHandleTokenRefresh) {
						localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
					}
					this.inactivityService.clickListening({
						expiredTokenTime,
						isHandleTokenRefresh,
					});
					this.inactivityService.tabChangeRevalidation({
						expiredTokenTime,
						isHandleTokenRefresh,
					});

					this.globalSync.broadcast('auth-change', {
						redirectTo: this.currentUserService.getUserDefaultPage(),
					});
					this.showLoginSuccessMessage();

					if (returnUrl) {
						this.router.navigateByUrl(returnUrl).then(
							success => {
								if (!success) {
									this.navigateToDefaultPage();
								}
							},
							() => {
								this.navigateToDefaultPage();
							},
						);
					} else if (routeToRedirect) {
						this.localStorageService.removeSessionStorageItem('routeToRedirect');
						this.isLocalizedPath({ pathname: routeToRedirect })
							? (window.location.href = routeToRedirect)
							: this.router.navigateByUrl(routeToRedirect).then(isRedirectSuccessful => {
									if (!isRedirectSuccessful) {
										this.navigateToDefaultPage();
									}
							  });
					} else {
						this.navigateToDefaultPage();
					}
				},
			);
	}

	isLocalizedPath({ pathname }: { pathname: string }): boolean {
		return pathname.startsWith('/en/') || pathname.startsWith('/ar/');
	}

	showLoginSuccessMessage(): void {
		this.toastService.show(this.translateService.instant('login.successful_login'), {
			classname: 'bg-success text-light',
		});
	}

	navigateToDefaultPage(): void {
		this.currentUserService.redirectToDefaultPage();
	}

	toggleUser(): Observable<UserData> {
		return this.http.post<UserData>(apiPaths.auth.toggleUser, {}).pipe(
			switchMap((userData: EncryptedUserData | UserData) => {
				const token = userData.token;
				const refresh_token = userData.refresh_token;
				const decryptedUserData = this.prepareUserData(userData);
				const rememberMe = isRememberMe();
				return this.nextJsIntegrationService
					.setCurrentUserCookie({
						userData: { ...decryptedUserData, refresh_token, token },
						rememberMe,
					})
					.pipe(
						map(() => {
							this.currentUserService.setUserData(decryptedUserData, true, false);
							this.currentUserService?.setToken(token);
							return { user: decryptedUserData.user, token, refresh_token };
						}),
					);
			}),
			map(userData => {
				queueMicrotask(() => {
					this.handleHybridRedirect({ redirectPath: this.currentUserService.getUserDefaultPage() });
				});
				return userData;
			}),
		);
	}

	getSamlLoginUrl(): Observable<{ login_url: string }> {
		return this.http.get<{ login_url: string }>(apiPaths.auth.saml.getLoginUrl);
	}

	/**
	 * Checks if the current user exists in the database
	 *
	 * @returns Boolean
	 */
	samlUserExists({ samlResponseId }: { samlResponseId: string }): Observable<Boolean> {
		return this.http.get<Boolean>(apiPaths.auth.saml.check, { params: { saml_response_id: samlResponseId } });
	}

	samlLogin({
		samlResponseId,
		samlProvider,
	}: {
		samlResponseId: string;
		samlProvider: ServiceProvider;
	}): Observable<UserData | undefined> {
		return new Observable(subscriber => {
			if (samlProvider.required_fields?.allowed_signup_user_types?.length === 1) {
				this.submitSamlLogin({ samlResponseId }).subscribe(
					userData => subscriber.next(userData),
					error => subscriber.error(error),
				);
			} else {
				this.samlUserExists({ samlResponseId }).subscribe((userExists: Boolean) => {
					if (userExists) {
						this.submitSamlLogin({ samlResponseId }).subscribe(
							userData => subscriber.next(userData),
							error => subscriber.error(error),
						);
					} else {
						this.router.navigate(['/auth/saml/signup'], {
							queryParams: {
								samlResponseId,
							},
						});
					}
				});
			}
		});
	}

	submitSamlLogin({
		samlResponseId,
		userType,
	}: {
		samlResponseId: string;
		userType?: string;
	}): Observable<UserData | undefined> {
		return this.http
			.post<EncryptedUserData>(apiPaths.auth.saml.login, {
				saml_response_id: samlResponseId,
				user_type: userType,
			})
			.pipe(
				map((encryptedUserData?: EncryptedUserData) => {
					if (encryptedUserData?.token) {
						const userData = this.prepareUserData(encryptedUserData);
						this.currentUser.setUserData(userData, true, true, () =>
							this.currentUser.pushLoginEventToDataLayer(),
						);
						return userData;
					}

					return;
				}),
			);
	}

	confirmUser(): Observable<UserData> {
		return this.http
			.post<ConfirmedUserPravicy>(apiPaths.auth.confirmUser, {
				confirmation_date: yearMonthDay(generateDateObject(new Date())),
			})
			.pipe(
				map((data: ConfirmedUserPravicy) => {
					const userData = this.currentUserService.getUserData();
					userData.user.confirmation_date = data.confirmation_date;
					this.currentUser.setUserData(userData, true);
					return userData;
				}),
			);
	}

	confirmConsentUser(): Observable<void> {
		return this.http
			.post<ConsestUserPravicy>(apiPaths.auth.confirmConsentUser, {
				confirmation_date: yearMonthDay(generateDateObject(new Date())),
			})
			.pipe(
				map((data: ConsestUserPravicy) => {
					this.updateUserConfirmationDate(data);
				}),
			);
	}

	updateUserConfirmationDate(data: ConsestUserPravicy): void {
		const userData = this.currentUserService.getUserData();
		userData.user.confirmation_date = data.confirmation_date;
		userData.user.consent_withdrawal_date = undefined;
		this.currentUser.setUserData(userData, true, true, () => this.currentUserService.redirectToDefaultPage());
	}

	getCryptoSettings(): Observable<CryptoSettings> {
		return this.http.get<CryptoSettings>(apiPaths.auth.getCryptoSettings);
	}

	encryptValue(data: { value: string; cryptoSettings: CryptoSettings }): string {
		return crypto
			.publicEncrypt(
				{
					key: Buffer.from(data.cryptoSettings.public_key).toString(),
				},
				Buffer.from(data.value, 'utf-8'),
			)
			.toString('base64');
	}

	doEncryption({ valueToBeEncrypted }: { valueToBeEncrypted: string }): Observable<string> {
		return new Observable(subscribe => {
			this.getCryptoSettings().subscribe(
				encryptionSettings => {
					const encryptedValue = this.encryptValue({
						value: valueToBeEncrypted,
						cryptoSettings: encryptionSettings,
					});
					subscribe.next(encryptedValue);
				},
				error => {
					subscribe.error(error);
				},
			);
		});
	}
	/**
	 * Stores a redirect URL to redirect the user to after he completes the registration form
	 *
	 * @param url Redirect URL
	 */
	setRedirectUrlAfterRegistration(url: string): void {
		this.localStorageService.setSessionStorageItem(REGISTRARTION_REDIRECT_ROUTE, url);
	}

	getRedirectUrlAfterRegistration(): string {
		return this.localStorageService.getSessionStorageItem(REGISTRARTION_REDIRECT_ROUTE);
	}

	removeRedirectUrlAfterRegistration(): void {
		this.localStorageService.removeSessionStorageItem(REGISTRARTION_REDIRECT_ROUTE);
	}

	switchToUsersDelegations({
		delegation_user,
		redirect,
		withDelay = false,
		suppressError = false,
	}: {
		delegation_user?: string;
		redirect?: string;
		withDelay?: boolean;
		suppressError?: boolean;
	}): Observable<UserData> {
		const requestPayload = delegation_user ? { delegation_user } : {};
		return this.http
			.post<UserData>(apiPaths.auth.switchToUsersDelegations, requestPayload, {
				params: { [SUPPRESS_ERRORS_FLAG]: suppressError },
			})
			.pipe(
				switchMap((userData: EncryptedUserData | UserData) => {
					const token = userData.token;
					const refresh_token = userData.refresh_token;
					const decryptedUserData = this.prepareUserData(userData);
					const rememberMe = isRememberMe();
					return this.nextJsIntegrationService
						.setCurrentUserCookie({
							userData: { ...decryptedUserData, refresh_token, token },
							rememberMe,
						})
						.pipe(
							map(() => {
								this.currentUserService.setUserData(decryptedUserData, rememberMe, false);
								this.currentUserService?.setToken(token);
								return { user: decryptedUserData.user, token, refresh_token };
							}),
						);
				}),
				map(userData => {
					queueMicrotask(() => {
						const redirectPath = redirect ?? this.currentUserService.getUserDefaultPage();
						if (withDelay) {
							setTimeout(() => {
								this.handleHybridRedirect({ redirectPath });
							}, SWITCH_TO_DELEGATED_USER_DELAY);
						} else {
							this.handleHybridRedirect({ redirectPath });
						}
					});
					return userData;
				}),
			);
	}

	/**
	 * Redirects to the given path using the appropriate navigation method.
	 * Uses handelNavigation for new version (Next.js/nginx) routes, otherwise falls back to location.replace.
	 *
	 * @param redirectPath - The path to redirect to.
	 */
	handleHybridRedirect({ redirectPath }: { redirectPath: string }): void {
		if (NEW_VERSION_ROUTES_MAPPER[redirectPath]) {
			this.currentUserService.handelNavigation({ route: redirectPath });
		} else {
			location.replace(redirectPath);
		}
	}
	// Initiates Google Meet OAuth2 authentication, and Opens a Google OAuth2 login popup
	googleMeetAuth({ clientId }: { clientId: string }): Observable<string> {
		try {
			this.googleMeetChannel = new BroadcastChannel('google_meet');
		} catch (error) {
			return new Observable(subscribe => {
				subscribe.error(error);
			});
		}

		if (this.googleMeetLoginWindow) {
			this.googleMeetLoginWindow.close();
		}

		return new Observable(subscribe => {
			const redirectUri = GOOGLE_MEET_REDIRECTION_URL;
			const authUrl = GOOGLE_MEET_AUTH_URL.replace('{CLIENT_ID}', clientId).replace(
				'{REDIRECT_URI}',
				redirectUri,
			);
			this.googleMeetLoginWindow = window.open(authUrl, '_blank');

			if (this.googleMeetChannel) {
				this.googleMeetChannel.onmessage = ({ data }) => {
					if (data) {
						subscribe.next(data);
					}
					this.googleMeetChannel?.close();
				};
			}
		});
	}

	//sends a request to the backend to retrieve the access token
	sendGoogleMeetAuthCode({
		googleMeetAuthCode,
	}: {
		googleMeetAuthCode: string;
	}): Observable<{ data: { access_token: string; token_type: string; expires_in: number; scope: string } }> {
		return this.http.post<{
			data: { access_token: string; token_type: string; expires_in: number; scope: string };
		}>(apiPaths.auth.sendGoogleMeetAuthCode, {
			code: googleMeetAuthCode,
			redirect_uri: GOOGLE_MEET_REDIRECTION_URL,
		});
	}

	getUserSettingsDefaultRoute(): string {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const defaultSegment = websiteSettings?.login_and_signup_section_visibility
			? 'change-password'
			: 'change-profile-picture';

		return `/user-settings/${defaultSegment}`;
	}
	handleLoginSuccess({ userData }: { userData: UserData }): void {
		const preparedUserData = this.prepareUserData(userData);
		this.currentUser.setUserData(preparedUserData, true, true, () => {
			this.currentUser.pushLoginEventToDataLayer();
			this.onLoginPassed();
		});
	}
	getSignupRoute({ isMultiEmployerEnabled }: { isMultiEmployerEnabled: boolean }): string {
		return isMultiEmployerEnabled ? '/auth/signup' : '/auth/jobseeker/signup';
	}
}
