import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles.ts';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class EvaluationFormLayoutCreateGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_LAYOUTS_CREATE);
	}
}
