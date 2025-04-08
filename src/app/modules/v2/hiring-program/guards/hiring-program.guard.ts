import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class HiringProgramGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return (
			this.websiteSettingsService.getWebsiteSettings()?.hiring_program_enabled &&
			this.currentUserService?.hasPermission(ADMIN_ROLES.HIRING_PROGRAM_LIST)
		);
	}
}
