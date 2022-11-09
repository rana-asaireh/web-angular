import { Injectable } from '@angular/core';
import { ActivatedRoute, CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { ApplicationDetailService } from '../../admin/talent-acquisition/application-page/application-detail.service';

@Injectable({
	providedIn: 'root',
})
export class PublicCandidateProfileViewGuard implements CanActivate {
	constructor(
		private route: ActivatedRoute,
		private currentUserService: CurrentUserService,
		private applicationDetailService: ApplicationDetailService,
	) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.isCurrentUserLoggedIn() &&
			(this.currentUserService.hasPermission(ADMIN_ROLES.CANDIDATE_SEARCH_LIST) ||
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER))
		) {
			return true;
		}

		if (this.route.snapshot.queryParams.action) {
			return new Observable(subscribe => {
				this.applicationDetailService.getSharedActionDetails(this.route.snapshot.queryParams.action).subscribe(
					data => {
						if (data) {
							subscribe.next(true);
						} else {
							subscribe.next(false);
						}
					},
					() => {
						subscribe.next(false);
					},
				);
			});
		}
		return false;
	}
}
