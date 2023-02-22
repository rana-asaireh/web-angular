import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable()
export class DefaultParamsInterceptor implements HttpInterceptor {
	constructor(private currentUserService: CurrentUserService) {}

	intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
		const urlObject = new URL(request.urlWithParams);
		const containsLangParam = urlObject.searchParams.get('lang');
		if (!containsLangParam) {
			return next.handle(this.addLanguageParam(request));
		}
		return next.handle(request);
	}
	addLanguageParam(request: HttpRequest<unknown>): HttpRequest<unknown> {
		return request.clone({
			setParams: {
				lang: this.currentUserService.getCurrentLanguage().toUpperCase(),
			},
		});
	}
}
