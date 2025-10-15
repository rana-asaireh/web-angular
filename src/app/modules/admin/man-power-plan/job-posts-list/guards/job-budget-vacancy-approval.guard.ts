import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class JobsBudgetVacancyApprovalGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.officer.key) ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
		) {
			return true;
		}

		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
