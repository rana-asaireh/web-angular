import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

interface UserData {
	userName: string;
	userRole: string;
	userLogo: string;
}

@Injectable({
	providedIn: 'root',
})
export class CurrentUserService {
	currentLanguage = 'ar';
	constructor() {
		// set styles link tag id
		document.querySelector('[href="styles.css"]')?.setAttribute('id', 'global-styles');
	}

	isCurrentUserLoggedIn(): boolean {
		return false;
	}

	switchLanguage(lang: string): void {
		this.currentLanguage = lang;
		if (lang === 'ar') {
			document.getElementById('global-styles')?.setAttribute('href', 'styles.rtl.css');
		} else {
			document.getElementById('global-styles')?.setAttribute('href', 'styles.css');
		}
	}
	getCurrentLanguage(): string {
		return this.currentLanguage;
	}
	getUserRoles(): string[] {
		// mock
		return ['admins_list', 'admins_update'];
	}

	// mock to be removed
	getUserData(): Observable<UserData> {
		return new Observable<UserData>(observer => {
			observer.next({
				userName: 'User Name',
				userRole: 'User Role',
				userLogo: '/assets/svg-icons/icon-stander.svg',
			});
		});
	}
}
