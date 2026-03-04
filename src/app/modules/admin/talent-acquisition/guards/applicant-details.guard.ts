import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { SharedApplicationService } from '@shared/services/shared-application/shared-application.service';

@Injectable({
	providedIn: 'root',
})
export class ApplicantDetailsGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private sharedApplicationService: SharedApplicationService,
	) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this.sharedApplicationService.applicationHiringProcessAccess()) {
			return true;
		}
		this.currentUserService.redirectToDefaultPage();
		return false;
	}
}
