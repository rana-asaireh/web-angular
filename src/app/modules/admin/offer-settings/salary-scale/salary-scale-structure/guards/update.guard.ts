import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { ADMIN_ROLES } from 'src/app/shared/constants';
import { CurrentUserService } from 'src/app/shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class UpdateSalaryScaleGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_LEVEL_UPDATE);
	}
}
