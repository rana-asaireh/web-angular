import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class AnalyticsDashboardGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this.currentUserService.haveDashboardAnalyticsPermissions()) {
			return true;
		}
		this.currentUserService.redirectToDefaultPage();
		return false;
	}
}
