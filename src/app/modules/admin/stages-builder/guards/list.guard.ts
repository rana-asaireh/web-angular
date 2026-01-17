import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ListGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}
	//To Do:  Replace the current canActivate implementation with the commented logic below after refactoring stages-builder-list component
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		// return this.websiteSettingsService.getWebsiteSettings().stage_templates_enabled
		// 	? this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_TEMPLATE_LIST)
		// 	: this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_LIST);
		const settings = this.websiteSettingsService.getWebsiteSettings();
		if (!settings.stage_templates_enabled) {
			return this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_LIST);
		}
		return this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_TEMPLATE_LIST);
	}
}
