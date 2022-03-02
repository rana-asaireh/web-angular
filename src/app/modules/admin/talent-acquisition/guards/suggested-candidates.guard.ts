import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { FIXED_ROLES } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class SuggestedCandidatesGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return (
			this.currentUserService.isSuperAdmin() || this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key)
		);
	}
}
