import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class GuestGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}

	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this.currentUserService.isCurrentUserLoggedIn()) {
			const { redirectUrl } = route.queryParams || {};
			this.currentUserService.handelNavigation({
				route: redirectUrl || this.currentUserService.getUserDefaultPage(),
			});
			return false;
		}

		return true;
	}
}
