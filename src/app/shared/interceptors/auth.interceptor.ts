import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, finalize, switchMap, take } from 'rxjs/operators';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { apiPaths } from '../api-paths';
import { CurrentUserService } from '../services/current-user/current-user.service';
import { SocketService } from '../services/socket/socket.service';
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
	refreshingInProgress = false;
	tokenSubject = new BehaviorSubject<string | null>(null);
	currentUserService: CurrentUserService | null = null;
	router: Router | null = null;
	authService: AuthService | null = null;
	urlsToSkipAddingAuthorizationHeader: string[] = [
		apiPaths.auth.refreshToken,
		// we do not want to add token to assets folder
		'assets',
	];
	token = '';
	constructor(private injector: Injector) {
		this.currentUserService = this.injector.get(CurrentUserService);
		this.router = this.injector.get(Router);
		this.authService = this.injector.get(AuthService);
	}

	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		const refreshToken = this.currentUserService?.getUserData()?.refresh_token || '';
		if (this.urlsToSkipAddingAuthorizationHeader.findIndex(url => req.url.includes(url)) < 0) {
			const token = this.token || this.currentUserService?.getUserData()?.token || '';
			if (this.token) {
				this.token = '';
			}
			const requestWithAuthHeader = this.addAuthorizationHeader(req, token);
			return next.handle(requestWithAuthHeader).pipe(
				catchError(err => {
					// in case of 401 http error
					if (err instanceof HttpErrorResponse && err.status === 401) {
						const currentUrl = this.router?.url || '';
						const isNotUaePassOrAdmin =
							!currentUrl.startsWith('/auth/uae-pass') && !currentUrl.startsWith('/auth/admin');
						// get refresh tokens
						if (token) {
							return this.refreshToken(requestWithAuthHeader, next, token, refreshToken);
						}
						if (isNotUaePassOrAdmin) {
							// otherwise logout and redirect to login page
							return this.logoutAndRedirect(err);
						}
					} // in case of 403 http error
					if (err instanceof HttpErrorResponse && err.status === 403) {
						// nothing to do here
					}
					// if error has status neither 401 nor 403 then just return this error
					return throwError(err);
				}),
			);
		} else {
			return next.handle(req);
		}
	}
	private logoutAndRedirect(err: HttpErrorResponse): Observable<HttpEvent<any>> {
		if (this.currentUserService?.isCurrentUserLoggedIn()) {
			this.currentUserService.handleUserLoggingOut({
				isLogoutClick: false,
				path: this.currentUserService.getUserAuthenticationPage(),
			});
		}
		return throwError(err);
	}
	private refreshToken(
		request: HttpRequest<any>,
		next: HttpHandler,
		oldToken: string,
		refresh_token: string,
	): Observable<HttpEvent<any>> {
		if (this.authService) {
			if (!this.refreshingInProgress) {
				this.refreshingInProgress = true;
				this.tokenSubject.next(null);
				return this.authService.refreshToken(oldToken, refresh_token).pipe(
					switchMap(res => {
						this.token = res.token;
						this.currentUserService?.setToken(res.token);
						this.tokenSubject.next(res.token);
						const socketService = this.injector.get(SocketService);
						socketService.disconnectSocket();
						socketService.initializeSocket();
						// repeat failed request with new token
						return next.handle(this.addAuthorizationHeader(request, res.token));
					}),
					finalize(() => {
						this.refreshingInProgress = false;
					}),
				);
			} else {
				// wait while getting new token
				return this.tokenSubject.pipe(
					filter(token => token !== null),
					take(1),
					switchMap(token => {
						// repeat failed request with new token
						return next.handle(this.addAuthorizationHeader(request, token));
					}),
				);
			}
		}
		return next.handle(request);
	}

	addAuthorizationHeader(request: HttpRequest<any>, token: string | null): HttpRequest<any> {
		// Clone the request and replace the original headers with
		// cloned headers, updated with the authorization.
		if (token) {
			return request.clone({
				headers: request.headers.set('Authorization', 'Bearer ' + token),
			});
		}
		return request;
	}
}
