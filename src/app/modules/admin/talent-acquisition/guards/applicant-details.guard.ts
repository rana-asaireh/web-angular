import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class ApplicantDetailsGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.isSiteEmployer() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_VIEW_JOB_APPLICATION) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)
		) {
			return true;
		}
		this.currentUserService.redirectToDefaultPage();
		return false;
	}
}
