import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class CandidateProfileGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return (
			this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_LIST) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SHOW_PROFILE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.INTERVIEWER)
		);
	}
}
