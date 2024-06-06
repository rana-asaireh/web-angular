import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class AuthenticatedGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private router: Router,
		private localStorageService: LocalStorageService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}
	canActivate(
		_: any,
		state: RouterStateSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return this.currentUserService.isCurrentUserLoggedIn() ? true : this.setRouteToRedirect(state.url);
	}

	setRouteToRedirect(setRouteToRedirect: string): UrlTree {
		this.localStorageService.setSessionStorageItem('routeToRedirect', setRouteToRedirect);

		return this.router.parseUrl(
			`/auth${
				this.websiteSettingsService.getWebsiteSettings().separate_users_login_enabled &&
				setRouteToRedirect.startsWith('/admin/')
					? '/admin'
					: ''
			}`,
		);
	}
}
