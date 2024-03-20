import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { FIXED_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class JobSuggestGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return (
			!!this.websiteSettingsService.getWebsiteSettings().hiring_manager_suggesting_job &&
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteManager())
		);
	}
}
