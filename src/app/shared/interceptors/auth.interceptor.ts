import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { apiPaths } from '../api-paths';
import { CurrentUserService } from '../services/current-user/current-user.service';
import { GOOGLE_TAGS_EVENTS } from '@shared/constants/google-tags-manager';
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
	refreshingInProgress = false;
	tokenSubject = new Subject<string | null>();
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
						// get refresh tokens
						if (token) {
							return this.refreshToken(requestWithAuthHeader, next, token);
						}
						if (!this.router?.url.startsWith('/auth/uae-pass')) {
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
			this.currentUserService.removeUserData();
			window.location.reload();
			this.currentUserService.pushDataLayer({ event: GOOGLE_TAGS_EVENTS.CLEAR_DATA });
		}
		return throwError(err);
	}
	private refreshToken(request: HttpRequest<any>, next: HttpHandler, oldToken: string): Observable<HttpEvent<any>> {
		if (this.authService) {
			if (!this.refreshingInProgress) {
				this.refreshingInProgress = true;
				this.tokenSubject.next(null);
				return this.authService.refreshToken(oldToken).pipe(
					switchMap(res => {
						this.token = res.token;
						this.currentUserService?.setToken(res.token);
						this.tokenSubject.next(res.token);
						this.refreshingInProgress = false;
						// repeat failed request with new token
						return next.handle(this.addAuthorizationHeader(request, res.token));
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
