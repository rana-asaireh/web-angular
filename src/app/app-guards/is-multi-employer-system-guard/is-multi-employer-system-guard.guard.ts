import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Observable, map } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class IsMultiEmployerSystemGuard implements CanActivate {
	constructor(private websiteSettingsService: WebsiteSettingsService) {}
	canActivate(): Observable<boolean> {
		return this.websiteSettingsService.callGetWebsiteSettingsAPI().pipe(
			map((websiteSettings: any) => {
				return websiteSettings.multi_employer_enabled;
			}),
		);
	}
}
