import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class IsAgencyGuard implements CanActivate {
	constructor(private currentUserService: CurrentUserService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		// TODO: change this to agency
		return this.currentUserService.getUserType() === 'Admin';
	}
}
