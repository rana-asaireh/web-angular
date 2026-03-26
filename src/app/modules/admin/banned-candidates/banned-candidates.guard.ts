import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class BannedCandidatesGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private websiteSettings: WebsiteSettingsService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.websiteSettings.getWebsiteSettings().enable_banned_candidate_screen &&
			this.currentUserService.isSuperAdmin()
		) {
			return true;
		}
		this.currentUserService.redirectToDefaultPage();
		return false;
	}
}
