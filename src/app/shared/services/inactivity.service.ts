// inactivity.service.ts

import { Injectable } from '@angular/core';
import { Observable, Subject, timer, fromEvent, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LocalStorageService } from './local-storage/local-storage.service';
import { Router } from '@angular/router';

@Injectable({
	providedIn: 'root',
})
export class InactivityService {
	private activityTimer$: Observable<number> = timer(0, 1000 * 60);
	private destroy$ = new Subject<void>();
	private mouseMoveSubscription: Subscription | undefined;

	constructor(private localStorageService: LocalStorageService, private router: Router) {}

	tiggerInactiveSessionTimeOut() {
		this.resetTimer();
		this.startTimer();
		this.resetTimerOnMouseActivity();
	}

	private resetTimer(): void {
		if (
			JSON.parse(localStorage.getItem('enableSessionTimeOut') as any) &&
			JSON.parse(localStorage.getItem('userLogedIn') as any)
		) {
			this.activityTimer$ = timer(0, 1000);
		}
	}

	private startTimer(): void {
		if (
			JSON.parse(localStorage.getItem('enableSessionTimeOut') as any) &&
			JSON.parse(localStorage.getItem('userLogedIn') as any)
		) {
			this.activityTimer$.pipe(takeUntil(this.destroy$)).subscribe(() => {
				const currentTime = new Date().getTime();
				// Check if there's no mouse movement for more than one expired time
				if (
					JSON.parse(localStorage.getItem('sessionTimeOut') as any) &&
					JSON.parse(localStorage.getItem('lastActivityTime') as any) &&
					currentTime - JSON.parse(localStorage.getItem('lastActivityTime') as any) >
						1000 * JSON.parse(localStorage.getItem('sessionTimeOut') as any) * 60
				) {
					this.logOut();
				}
			});
		}
	}

	public resetTimerOnMouseActivity(): void {
		if (
			JSON.parse(localStorage.getItem('enableSessionTimeOut') as any) &&
			JSON.parse(localStorage.getItem('userLogedIn') as any)
		) {
			this.mouseMoveSubscription = fromEvent(document, 'mousemove')
				.pipe(takeUntil(this.destroy$))
				.subscribe(() => {
					this.resetTimer();
					localStorage.setItem('lastActivityTime', JSON.stringify(new Date().getTime())); // Update last activity time on mouse movement
				});
		}
	}

	private logOut(): void {
		this.localStorageService.removeLocalStorageItem('user');
		this.localStorageService.removeSessionStorageItem('user');
		this.localStorageService.removeSessionStorageItem('routeToRedirect');
		this.router.navigateByUrl('/auth');
		window.location = window.location;
		this.cleanUpService();
	}

	public cleanUpService() {
		if (this.mouseMoveSubscription) {
			this.mouseMoveSubscription.unsubscribe();
			this.destroy$.next();
			this.destroy$.complete();
			localStorage.removeItem('sessionTimeOut');
			localStorage.removeItem('enableSessionTimeOut');
			localStorage.removeItem('userLogedIn');
		}
	}
}
