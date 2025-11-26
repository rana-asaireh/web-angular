import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { NEW_VERSION_ROUTES_MAPPER } from '@new-version-app/constants/routes.constants';
import { getCurrentLanguage } from '@shared/utilities/helpers';

@Injectable({
	providedIn: 'root',
})
export class NewVersionNavigationGuard implements CanActivate {
	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
		const lang = getCurrentLanguage();
		// For dynamic routes, we expect the full path to be passed in data.fullPath
		const dynamicRoute = route.data?.fullPath;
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
		window.location.href = `/${lang}${state.url}`;
		return false;
	}
}
