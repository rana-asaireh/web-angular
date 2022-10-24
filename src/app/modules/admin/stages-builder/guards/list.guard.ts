import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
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
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return new Observable(subscriber => {
			this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
				if (websiteSettings.stage_templates_enabled) {
					subscriber.next(this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_TEMPLATE_LIST));
				} else {
					subscriber.next(this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_LIST));
				}
			});
		});
	}
}
