import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class SwitchToDelegatedUserRolesGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		const queryParams = route.queryParams;
		if (queryParams.delegation_user_id === this.currentUserService.getUserData()?.user?.on_behalf?._id) {
			return this.router.parseUrl(queryParams.redirect);
		}
		return true;
	}
}
