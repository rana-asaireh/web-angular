import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class CareerFairGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	canActivate(): Observable<boolean> {
		return this.websiteSettingsService.callGetWebsiteSettingsAPI().pipe(
			map((websiteSettings: any) => {
				return (
					(!this.currentUserService.isEmployerUser() ||
						(this.currentUserService.isEmployerUser() &&
							(this.currentUserService.getUserData()?.user?.employer_info?.career_fair_feature_enabled ||
								this.currentUserService.getUserData()?.user?.employer?.employer_info
									?.career_fair_feature_enabled))) &&
					this.currentUserService.hasPermission(ADMIN_ROLES.CAREER_FAIR_EVENTS_LIST) &&
					websiteSettings?.career_fair_enabled
				);
			}),
		);
	}
}
