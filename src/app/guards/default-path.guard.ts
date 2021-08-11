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
		console.log(this.currentUserService);
		console.log(this.router);
		return true;
		// if (!this.currentUserService.isCurrentUserLoggedIn()) {
		// 	return true;
		// }
		// else {
		// 	return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
		// }
	}
}
