import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Injectable({
	providedIn: 'root',
})
export class AgencyCandidateGuard implements CanActivate {
	constructor(private websiteSettingsService: WebsiteSettingsService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return new Observable<boolean>(subject => {
			this.websiteSettingsService.getWebsiteSettings().subscribe(
				(websiteSettings: WebsiteSettings) => {
					return subject.next(!!websiteSettings.apply_new_agency_work_flow);
				},
				() => {
					subject.next(false);
				},
			);
		});
	}
}
