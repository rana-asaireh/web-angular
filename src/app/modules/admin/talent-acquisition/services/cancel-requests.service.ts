import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CancelRequestsService {
	private cancelPending$ = new Subject<void>();

	cancelAllRequests(): void {
		this.cancelPending$.next();
	}

	onCancel(): Observable<void> {
		return this.cancelPending$.asObservable();
	}
}
