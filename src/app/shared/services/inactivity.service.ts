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

	clickListening({
		expiredTokenTime,
		isHandleTokenRefresh,
	}: {
		expiredTokenTime: number;
		isHandleTokenRefresh: boolean;
	}) {
		const documentClickObservable = fromEvent(window, 'click');
		this.documentClickSubscription = documentClickObservable.subscribe(() => {
			if (isHandleTokenRefresh) {
				this.validateUserLastActivity(expiredTokenTime);
			}
			this.handleUserDataWhenChanged();
		});
	}

	tabChangeRevalidation({
		expiredTokenTime,
		isHandleTokenRefresh,
	}: {
		isHandleTokenRefresh: boolean;
		expiredTokenTime: number;
	}) {
		const documentClickObservable = fromEvent(window, 'visibilitychange');
		this.documentVisibilityChangeSubscription = documentClickObservable.subscribe(() => {
			this.handleUserDataWhenChanged();
			if (isHandleTokenRefresh) {
				this.validateUserLastActivity(expiredTokenTime);
			}
		});
	}

	handleUserDataWhenChanged(): void {
		const userDataSetId = this.currentUserService.getUserData()?.userDataSetId;
		if (!userDataSetId) {
			return;
		}
		if (this.currentUserService.previousUserDataSetId !== userDataSetId) {
			location.replace(this.currentUserService.getUserDefaultPage());
		}
	}

	validateUserLastActivity(ExpirdTokenTime: number) {
		const currentTime = new Date().getTime();
		const lastActivityTime = JSON.parse(localStorage.getItem('lastActivityTime') as any);
		if ((lastActivityTime && currentTime - lastActivityTime > 1000 * ExpirdTokenTime * 60) || !lastActivityTime) {
			this.stopListening();
		} else {
			localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime()));
		}
	}

	stopListening() {
		if (this.documentClickSubscription) {
			this.documentClickSubscription.unsubscribe();
		}
		if (this.documentVisibilityChangeSubscription) {
			this.documentVisibilityChangeSubscription.unsubscribe();
		}
		if (this.currentUserService.isCurrentUserLoggedIn()) {
			this.currentUserService.handleUserLoggingOut({ isLogoutClick: false });
		}
	}
}
