import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { ADMIN_ROLES } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class AccessGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return (
			this.currentUserService.hasPermission(ADMIN_ROLES.THEME_SETTINGS_LIST) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LAYOUTS_LIST)
		);
	}
}
