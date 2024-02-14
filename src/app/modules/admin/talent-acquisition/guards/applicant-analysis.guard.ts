import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { CanActivate, UrlTree } from '@angular/router';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class ApplicantAnalysisGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.approver.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_ANALYTICS)
		) {
			return true;
		}

		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
