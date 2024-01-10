// inactivity.service.ts

import { Injectable } from '@angular/core';
import { Subscription, fromEvent } from 'rxjs';
import { CurrentUserService } from './current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class InactivityService {
	private documentClickSubscription: Subscription | undefined;

	constructor(private currentUserService: CurrentUserService) {}

	startListening(tokenExpirdTime: number) {
		const documentClickObservable = fromEvent(document, 'click');

		this.documentClickSubscription = documentClickObservable.subscribe(() => {
			const currentTime = new Date().getTime();
			if (
				JSON.parse(localStorage.getItem('lastActivityTime') as any) &&
				currentTime - JSON.parse(localStorage.getItem('lastActivityTime') as any) > 1000 * tokenExpirdTime * 60
			) {
				this.stopListening();
			} else {
				localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
			}
		});
	}

	stopListening() {
		if (this.documentClickSubscription) {
			this.documentClickSubscription.unsubscribe();
		}
		localStorage.removeItem('lastActivityTime');
		this.currentUserService.logoutAndRedirect();
	}
}
