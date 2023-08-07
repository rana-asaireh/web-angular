import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { Observable, map } from 'rxjs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class IsNotSiteManagerSystemGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}
	canActivate(): Observable<boolean> {
		return this.websiteSettingsService.callGetWebsiteSettingsAPI().pipe(
			map((websiteSettings: any) => {
				return !websiteSettings.multi_employer_enabled || this.currentUserService.isEmployerUser();
			}),
		);
	}
}
