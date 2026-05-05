import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';

@Injectable({
	providedIn: 'root',
})
export class IsAdminOrCompanyGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		const userType = this.currentUserService.getUserType();
		return [USER_TYPES.ADMIN, USER_TYPES.COMPANY].includes(userType);
	}
}
