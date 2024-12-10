import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { dropDownsSchema } from '../../dropdowns-schema';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class JobPostDropdownListGuard implements CanActivate {
	constructor(private router: Router, private websiteSettingsService: WebsiteSettingsService) {}

	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		const dropdown = dropDownsSchema.job_post[route.params.dropdownType];
		const websiteSettingDependancykey = dropdown.schemaConfig?.dependsOnWebsiteSettingKey;
		if (
			!dropdown ||
			(websiteSettingDependancykey &&
				!this.websiteSettingsService.getWebsiteSettings()?.[websiteSettingDependancykey])
		) {
			this.router.navigate(['/not-found']);
			return false;
		}
		return true;
	}
}
