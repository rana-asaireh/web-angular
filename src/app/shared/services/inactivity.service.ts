// inactivity.service.ts

import { Injectable } from '@angular/core';
import { Subscription, fromEvent } from 'rxjs';
import { CurrentUserService } from './current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class InactivityService {
	private documentClickSubscription: Subscription | undefined;
	private documentVisibilityChangeSubscription: Subscription | undefined;

	constructor(private currentUserService: CurrentUserService) {}

	startListening(tokenExpirdTime: number) {
		const documentClickObservable = fromEvent(document, 'click');
		this.documentClickSubscription = documentClickObservable.subscribe(() => {
			const currentTime = new Date().getTime();
			const lastActivityTime = JSON.parse(localStorage.getItem('lastActivityTime') as any);
			if (lastActivityTime && currentTime - lastActivityTime > 1000 * tokenExpirdTime * 60) {
				this.stopListening();
			} else {
				localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
			}
		});
	}

	revalidation(tokenExpirdTime: number) {
		const documentClickObservable = fromEvent(document, 'visibilitychange');
		this.documentVisibilityChangeSubscription = documentClickObservable.subscribe(() => {
			const currentTime = new Date().getTime();
			const lastActivityTime = JSON.parse(localStorage.getItem('lastActivityTime') as any);
			if (
				(lastActivityTime && currentTime - lastActivityTime > 1000 * tokenExpirdTime * 60) ||
				!lastActivityTime
			) {
				this.stopListening();
			}
		});
	}

	stopListening() {
		if (this.documentClickSubscription) {
			this.documentClickSubscription.unsubscribe();
		}
		if (this.documentVisibilityChangeSubscription) {
			this.documentVisibilityChangeSubscription.unsubscribe();
		}
		this.currentUserService.logoutAndRedirect();
	}
}
