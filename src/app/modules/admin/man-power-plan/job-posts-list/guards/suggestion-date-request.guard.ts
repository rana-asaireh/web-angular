import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { FIXED_ROLES } from '@shared/constants/roles';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class SuggestionDateRequestGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private router: Router,
		private websiteSettings: WebsiteSettingsService,
	) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			(this.websiteSettings.getWebsiteSettings().allow_hiring_managers_group_as_interviewers &&
				this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key))
		) {
			return true;
		}

		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
