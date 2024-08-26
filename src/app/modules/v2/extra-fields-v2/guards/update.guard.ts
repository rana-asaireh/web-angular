import { Injectable } from '@angular/core';
import { ActivatedRoute, CanActivate, Router, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class UpdateGuard implements CanActivate {
	constructor(
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
	) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (
			this.currentUserService.hasPermission(
				this.activatedRoute.snapshot.params.group + ADMIN_ROLES.EXTRA_FIELDS_UPDATE,
			)
		) {
			return true;
		}
		return this.router.parseUrl(this.currentUserService.getUserDefaultPage());
	}
}
