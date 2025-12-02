import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class BackButtonService {
	previousUrl: string | undefined;
	currentUrl: string | undefined;

	constructor(private router: Router, private currentUserService: CurrentUserService) {}

	generatePreviousUrl(): void {
		this.currentUrl = this.router.url;
		this.router.events.subscribe(event => {
			if (event instanceof NavigationEnd) {
				this.previousUrl = this.currentUrl;
				this.currentUrl = event.url;
			}
		});
	}

	canGoBack(): boolean {
		if (!this.previousUrl) {
			return false;
		}
		return !this.previousUrl.includes('auth') && this.currentUserService.isCurrentUserLoggedIn();
	}
}
