import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable()
export class DefaultParamsInterceptor implements HttpInterceptor {
	constructor(private currentUserService: CurrentUserService) {}

	intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
		const urlObject = new URL(request.urlWithParams);
		const defaultParams: { [key: string]: string } = { referer: window.location.href };
		const containsLangParam = urlObject.searchParams.get('lang');
		if (!containsLangParam) {
			defaultParams.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		}
		return next.handle(this.addParams(request, defaultParams));
	}

	addParams(request: HttpRequest<unknown>, params: { [key: string]: string }): HttpRequest<unknown> {
		return request.clone({
			setParams: params,
		});
	}
}
