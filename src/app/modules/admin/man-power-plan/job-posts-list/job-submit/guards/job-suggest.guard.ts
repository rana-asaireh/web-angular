import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { FIXED_ROLES } from '@shared/constants/roles';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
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
		private router: Router,
	) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return new Observable<boolean | UrlTree>(subject => {
			this.websiteSettingsService.getWebsiteSettings().subscribe(
				(websiteSettings: WebsiteSettings) => {
					return subject.next(
						!!websiteSettings.hiring_manager_suggesting_job &&
							(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
								this.currentUserService.isSuperAdmin() ||
								this.currentUserService.isSiteManager()),
					);
				},
				() => {
					subject.next(this.router.parseUrl(this.currentUserService.getUserDefaultPage()));
				},
			);
		});
	}
}
