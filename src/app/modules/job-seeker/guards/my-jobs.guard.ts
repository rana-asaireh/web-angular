import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class MyJobsGuard implements CanActivate {
	constructor(private websiteSettingsService: WebsiteSettingsService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return this.websiteSettingsService.getWebsiteSettings().pipe(
			map((settings: WebsiteSettings) => {
				return !!!settings.hide_my_jobs_from_candidate_side;
			}),
		);
	}
}
