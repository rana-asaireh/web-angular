import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute } from '@angular/router';

@Injectable()
export class DefaultParamsInterceptor implements HttpInterceptor {
	constructor(private currentUserService: CurrentUserService, private activatedRoute: ActivatedRoute) {}

	intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
		const params = request.params;
		let clonedHttpParams = new HttpParams();
		params?.keys()?.forEach((key: string) => {
			params.getAll(key)?.forEach((value: string) => {
				clonedHttpParams = value?.toString()?.includes('%')
					? clonedHttpParams.append(key, encodeURIComponent(encodeURIComponent(value)))
					: clonedHttpParams.append(key, encodeURIComponent(value));
			});
		});
		const urlObject = new URL(request.urlWithParams);
		const defaultParams: { [key: string]: string } = {};
		const containsLangParam = urlObject.searchParams.get('lang');
		if (!containsLangParam) {
			defaultParams.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		}
		const publicActionId = this.activatedRoute.snapshot.queryParams?.action;
		if (publicActionId) {
			defaultParams.public_action_id = publicActionId;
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
