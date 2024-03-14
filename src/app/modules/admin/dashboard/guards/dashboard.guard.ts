import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class DashboardGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteManager() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_SHOW_MY_JOBS) ||
			Object.entries(this.currentUserService.getUserDashboardPermissions())?.some(permission => permission[1])
		) {
			return true;
		}

		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
