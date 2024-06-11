import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';

@Injectable({
	providedIn: 'root',
})
export class IsRegistrationCompletedGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		// prevent user to access complete registration page if already completed

		return !this.currentUserService.isProfileCompleted() &&
			this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER
			? true
			: this.router.parseUrl('/auth');
	}
}
