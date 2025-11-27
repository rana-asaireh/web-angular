import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CancelRequestsService } from '@modules/admin/talent-acquisition/services/cancel-requests.service';

@Injectable()
export class CancelRequestsInterceptor implements HttpInterceptor {
	constructor(private cancelService: CancelRequestsService) {}

	intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
		return next.handle(request).pipe(takeUntil(this.cancelService.onCancel()));
	}
}
