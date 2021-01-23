import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CurrentUserService } from '../services/current-user/current-user.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
	constructor(private currentUserService: CurrentUserService) {}

	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		// Get the auth token from the service.
		const userData = this.currentUserService.getUserData();

		// Clone the request and replace the original headers with
		// cloned headers, updated with the authorization.
		if (userData) {
			const authReq = req.clone({
				headers: req.headers.set('Authorization', 'Bearer ' + userData.token),
			});
			// send cloned request with header to the next handler.
			return next.handle(authReq);
		} else {
			return next.handle(req);
		}
	}
}
