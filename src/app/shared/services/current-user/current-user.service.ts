import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class CurrentUserService {
	constructor() {
		// set styles link tag id
		document.querySelector(' href="styles.css"')?.setAttribute('id', 'global-styles');
	}

	isCurrentUserLoggedIn(): boolean {
		return false;
	}

	switchLanguage(lang: string): void {
		if (lang === 'ar') {
			document.getElementById('global-styles')?.setAttribute('href', 'assets/styles.rtl.css');
		} else {
			document.getElementById('global-styles')?.setAttribute('href', 'styles.css');
		}
	}
	getUserRoles(): string[] {
		// mock
		return ['admins_list', 'admins_update'];
	}
}
