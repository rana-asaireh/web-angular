import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { NEW_VERSION_ROUTES_MAPPER } from '@new-version-app/constants/routes.constants';
import { getCurrentLanguage } from '@shared/utilities/helpers';

@Injectable({
	providedIn: 'root',
})
export class NewVersionNavigationGuard implements CanActivate {
	canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
		if (route.queryParams.system === 'legacy') {
			return true;
		}
		console.log('NewVersionNavigationGuard', { route });
		const lang = getCurrentLanguage();
		// For dynamic routes, we expect the full path to be passed in data.fullPath
		const dynamicRoute = route.data?.fullPath; //TODO: to be handle the create/edit guards with this guard
		console.log('dynamicRoute', { dynamicRoute }, route.data);
		const newVersionRoute = NEW_VERSION_ROUTES_MAPPER[dynamicRoute];
		if (dynamicRoute) {
			let newRoute = newVersionRoute;
			const routeParams = route.params;
			console.log('routeParams', routeParams);
			Object.keys(routeParams).forEach(key => {
				console.log('key', key);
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
