import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class ExtraFieldsPermissionGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		const action = route.data?.permissionAction;
		const group = route.params?.group;

		const permissionPrefix =
			group === 'interview-form' ? 'INTERVIEW_EXTRA_FIELDS_' : 'FACE_TO_FACE_INTERVIEW_EXTRA_FIELDS_';

		const permissionKey = `${permissionPrefix}${action}` as keyof typeof ADMIN_ROLES;
		const permission = ADMIN_ROLES[permissionKey];

		if (this.currentUserService.hasPermission(permission)) {
			return true;
		}

		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
