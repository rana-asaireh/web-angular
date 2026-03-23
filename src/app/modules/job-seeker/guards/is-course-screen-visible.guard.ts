import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isScreenVisible } from '@shared/utilities/screen-visibility.util';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class isCourseScreenVisibleGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
	) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return isScreenVisible({
			screenVisibility: this.websiteSettingsService.getWebsiteSettings().screen_visibility,
			key: SCREEN_KEYS.COURSES,
		})
			? true
			: this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
