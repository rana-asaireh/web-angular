import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { CurrentUserService } from '../services/current-user/current-user.service';
import { LocalStorageService } from '../services/local-storage/local-storage.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
	refreshingInProgress = false;
	tokenSubject = new Subject<string | null>();
	currentUserService: CurrentUserService | null = null;
	router: Router | null = null;
	authService: AuthService | null = null;
	constructor(private injector: Injector) {
		this.currentUserService = this.injector.get(CurrentUserService);
		this.router = this.injector.get(Router);
		this.authService = this.injector.get(AuthService);
	}

	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		const token = this.currentUserService?.getUserData()?.token || '';
		return next.handle(this.addAuthorizationHeader(req, token)).pipe(
			catchError(err => {
				// in case of 401 http error
				if (err instanceof HttpErrorResponse && err.status === 401) {
					// get refresh tokens
					if (token) {
						return this.refreshToken(req, next, token);
					} // otherwise logout and redirect to login page
					return this.logoutAndRedirect(err);
				} // in case of 403 http error (refresh token failed)
				if (err instanceof HttpErrorResponse && err.status === 403) {
					// logout and redirect to login page
					return this.logoutAndRedirect(err);
				}
				// if error has status neither 401 nor 403 then just return this error
				return throwError(err);
			}),
		);
	}
	private logoutAndRedirect(err: HttpErrorResponse): Observable<HttpEvent<any>> {
		if (this.currentUserService && this.router) {
			this.currentUserService.removeUserData();
			this.router.navigateByUrl('/auth');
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
						this.refreshingInProgress = false;
						this.tokenSubject.next(res.token);
						this.currentUserService?.setToken(res.token);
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
