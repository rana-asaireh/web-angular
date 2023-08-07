import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { Observable, map } from 'rxjs';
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
	canActivate(): Observable<boolean> {
		return this.websiteSettingsService.callGetWebsiteSettingsAPI().pipe(
			map((websiteSettings: any) => {
				return websiteSettings.multi_employer_enabled ? !this.currentUserService.isEmployerUser() : false;
			}),
		);
	}
}
