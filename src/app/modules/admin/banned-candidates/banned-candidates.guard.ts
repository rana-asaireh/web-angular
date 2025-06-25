import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class BannedCandidatesGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this.currentUserService.isSuperAdmin()) {
			return true;
		}
		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
