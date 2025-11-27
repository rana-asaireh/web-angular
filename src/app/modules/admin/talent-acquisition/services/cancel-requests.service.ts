import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CancelRequestsService {
	private cancelPending$ = new Subject<void>();

	cancelAllRequests(): void {
		this.cancelPending$.next();
	}

	onCancel() {
		return this.cancelPending$.asObservable();
	}
}
