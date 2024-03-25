import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class CareerFairGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	canActivate(): boolean {
		return (
			((!this.currentUserService.isEmployerUser() &&
				this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_LIST)) ||
				(this.currentUserService.isEmployerUser() &&
					this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_FEATURE_ENABLED) &&
					this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_LIST))) &&
			this.websiteSettingsService?.getWebsiteSettings().career_fair_enabled
		);
	}
}
