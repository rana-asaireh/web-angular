import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class CandidateAnalyticsDashboardGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return (
			// TODO: add Candidate Analytics Permissions
			this.currentUserService.haveDashboardRequisitionPermissions() ||
			this.router.parseUrl(this.currentUserService.getUserDefaultPage())
		);
	}
}
