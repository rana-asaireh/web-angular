import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class InviewsGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		if (!websiteSettings.inviews_settings.enabled || this.currentUserService.isEmployerSystem()) {
			this.currentUserService.redirectToDefaultPage();
			return false;
		}
		return !!websiteSettings.inviews_settings.enabled && !this.currentUserService.isEmployerSystem();
	}
}
