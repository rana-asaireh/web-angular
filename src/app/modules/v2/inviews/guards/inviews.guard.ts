import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class InviewsGuard implements CanActivate {
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return new Observable<boolean>(subject => {
			this.websiteSettingsService.getWebsiteSettings().subscribe(
				(websiteSettings: WebsiteSettings) => {
					if (!!!websiteSettings.inviews_settings.enabled || this.currentUserService.isEmployerSystem()) {
						this.router.navigate([this.currentUserService.getUserDefaultPage()]);
					}
					return subject.next(
						!!websiteSettings.inviews_settings.enabled && !this.currentUserService.isEmployerSystem(),
					);
				},
				() => {
					this.router.navigate([this.currentUserService.getUserDefaultPage()]);
				},
			);
		});
	}
}
