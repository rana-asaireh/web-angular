import { Injectable } from '@angular/core';
import {
	HttpRequest,
	HttpHandler,
	HttpEvent,
	HttpInterceptor,
	HttpParams,
	HttpUrlEncodingCodec,
} from '@angular/common/http';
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
		console.log(params);

		const codec = new HttpUrlEncodingCodec();
		const urlObject = new URL(codec.encodeValue(request.urlWithParams));

		const defaultParams: { [key: string]: string } = { referer: window.location.href };
		const containsLangParam = urlObject.searchParams.get('lang');
		if (!containsLangParam) {
			defaultParams.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		}
		return next.handle(this.addParams(request, defaultParams, clonedHttpParams));
	}

	addParams(
		request: HttpRequest<unknown>,
		params: { [key: string]: string },
		clonedHttpParams: HttpParams,
	): HttpRequest<unknown> {
		return request.clone({
			setParams: params,
			params: clonedHttpParams,
		});
	}
}
