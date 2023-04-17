import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable()
export class DefaultParamsInterceptor implements HttpInterceptor {
	constructor(private currentUserService: CurrentUserService) {}

	intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
		const params = request.params;
		let clonedHttpParams = new HttpParams();
		params.keys().forEach((key: string) => {
			if (key === 'email') {
				return;
			}
			params.getAll(key)?.forEach((value: string) => {
				clonedHttpParams = value.toString().includes('%')
					? clonedHttpParams.append(key, encodeURIComponent(encodeURIComponent(value)))
					: clonedHttpParams.append(key, encodeURIComponent(value));
			});
		});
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
