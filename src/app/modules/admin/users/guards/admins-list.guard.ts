import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
// import { ADMIN_ROLES } from 'src/app/shared/constants';
import { CurrentUserService } from 'src/app/shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class AdminsListGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(
		route: ActivatedRouteSnapshot,
		state: RouterStateSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		// return this.currentUserService.getUserRoles().indexOf(ADMIN_ROLES.ADMINS_LIST) > -1;
		return true;
	}
}
