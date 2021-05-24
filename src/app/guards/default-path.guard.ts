import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class DefaultPathGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (!this.currentUserService.isCurrentUserLoggedIn()) {
			return this.router.parseUrl('/auth');
		} else if (this.currentUserService.getUserType() === 'Jobseeker') {
			return this.router.parseUrl('job-seeker/profile');
		} else if (this.currentUserService.getUserType() === 'Admin') {
			return this.router.parseUrl('admin/dropdown-values/job-seeker/sectors');
		}
		return false;
	}
}
