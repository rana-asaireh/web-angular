import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { finalize, Observable, shareReplay } from 'rxjs';

@Injectable()
export class CachingInterceptor implements HttpInterceptor {
	requestCache = new Map<string, Observable<HttpEvent<any>>>();

	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		if (req.method !== 'GET') {
			return next.handle(req); // Pass through non-GET requests
		}
		const requestKey = req.urlWithParams; // Unique key for caching (includes query params)
		if (this.requestCache.has(requestKey)) {
			// Return existing observable if request is already in progress
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			return this.requestCache.get(requestKey)!;
		}

		// If request is new, proceed with HTTP call and cache it
		const request$ = next.handle(req).pipe(
			shareReplay(1), // Ensures all subscribers share the same response
			finalize(() => this.requestCache.delete(requestKey)), // Remove from cache when completed
		);

		this.requestCache.set(requestKey, request$);
		return request$;
	}
}
