import { Injectable } from '@angular/core';
import { CanActivate, UrlTree, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { SharedApplicationService } from '@shared/services/shared-application/shared-application.service';

@Injectable({
	providedIn: 'root',
})
export class ApplicantDetailsGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private router: Router,
		private sharedApplicationService: SharedApplicationService,
	) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this.sharedApplicationService.applicationHiringProcessAccess()) {
			return true;
		}

		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
