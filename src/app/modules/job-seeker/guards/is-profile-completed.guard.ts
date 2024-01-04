import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class IsProfileCompletedGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		// allow user to access profile when the registration form is completed
		return this.currentUserService.isProfileCompleted()
			? true
			: this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
