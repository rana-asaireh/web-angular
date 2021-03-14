import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { DomSanitizer } from '@angular/platform-browser';

@Injectable()
export class ErrorsInterceptor implements HttpInterceptor {
	constructor(private toastService: ToastService, private domSanitizer: DomSanitizer) {}

	intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		return next.handle(request).pipe(
			catchError((error: HttpErrorResponse) => {
				// if TokenExpiredError, do not show error, refresh token will happen
				if (error.status !== 401) {
					let errorMessage = error?.error?.message || '';
					if (error?.error?.errors?.length) {
						error?.error?.errors.forEach((er: any, index: number) => {
							errorMessage += '<br>' + (index + 1) + '. ' + er?.msg || '';
						});
					}

					this.domSanitizer.bypassSecurityTrustHtml(errorMessage);

					this.toastService.show(errorMessage, {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
						html: true,
					});
				}
				return throwError(error);
			}),
		);
	}
}
