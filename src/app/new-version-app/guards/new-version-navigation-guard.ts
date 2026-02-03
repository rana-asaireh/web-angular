import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { NEW_VERSION_ROUTES_MAPPER } from '@new-version-app/constants/routes.constants';
import { getCurrentLanguage } from '@shared/utilities/helpers';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Injectable({
	providedIn: 'root',
})
export class NewVersionNavigationGuard implements CanActivate {
	//To Do:  To remove the constructor and the if (!this.websiteSettingsService.getWebsiteSettings().stage_templates_enabled) block after refactoring stages-builder-list component
	constructor(private websiteSettingsService: WebsiteSettingsService) {}
	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
		if (!this.websiteSettingsService.getWebsiteSettings().stage_templates_enabled) {
			return true; // allow staying in the current app at route (/admin/stages-builder)
		}
		if (route.queryParams.system === 'legacy') {
			return true;
		}
		const lang = getCurrentLanguage();
		// For dynamic routes, we expect the full path to be passed in data.fullPath
		const dynamicRoute = route.data?.fullPath; //TODO: to be handle the create/edit guards with this guard
		const newVersionRoute = NEW_VERSION_ROUTES_MAPPER[dynamicRoute];
		if (dynamicRoute) {
			let newRoute = newVersionRoute;
			const routeParams = route.params;
			Object.keys(routeParams).forEach(key => {
				newRoute = newRoute.replace(`:${key}`, routeParams[key]);
			});
			window.location.href = `/${lang}${newRoute}`;
			return false;
		}
		// If we reach here, it means we have a non-dynamic route
		const newVersionRouteForStatic = NEW_VERSION_ROUTES_MAPPER[state.url];
		if (newVersionRouteForStatic) {
			window.location.href = `/${lang}${newVersionRouteForStatic}`;
			return false;
		}
		return false;
	}
}
