import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Injectable({
	providedIn: 'root',
})
export class UpdateVacancyRequsitionGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}

	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (this.currentUserService.hasPermission(ADMIN_ROLES.JOB_VACANCY_REQUISITIONS_UPDATE)) {
			return true;
		}
		this.currentUserService.redirectToDefaultPage();
		return false;
	}
}
