import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class IsMultiEmployerSystemGuard implements CanActivate {
	constructor(private websiteSettingsService: WebsiteSettingsService) {}
	canActivate(): boolean {
		return this.websiteSettingsService.getWebsiteSettings()?.multi_employer_enabled;
	}
}
