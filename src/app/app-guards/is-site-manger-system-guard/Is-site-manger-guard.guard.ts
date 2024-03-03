import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class IsSiteMangerSystemGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}
	canActivate(): boolean {
		return this.websiteSettingsService.getWebsiteSettings().multi_employer_enabled
			? !this.currentUserService.isEmployerUser()
			: false;
	}
}
