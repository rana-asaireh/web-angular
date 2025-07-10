import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({ providedIn: 'root' })
export class BanningListGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private websiteSettings: WebsiteSettingsService) {}

	canActivate(): boolean {
		return (
			this.websiteSettings.getWebsiteSettings().enable_banned_candidate_screen &&
			this.currentUserService.isSuperAdmin()
		);
	}
}
