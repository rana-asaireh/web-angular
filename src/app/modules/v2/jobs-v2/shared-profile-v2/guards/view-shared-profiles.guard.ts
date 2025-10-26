import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class ViewSharedProfilesGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
				this.currentUserService.getUserData().user.can_receive_applicant) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW)
		) {
			return true;
		} else if (this.currentUserService.getUserData().user.can_request_job) {
			return this.router.parseUrl('/admin/man-power-plan/jobs-requisitions');
		} else {
			return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
		}
	}
}
