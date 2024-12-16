import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { ListService } from '../../list/list.service';

@Injectable({
	providedIn: 'root',
})
export class JobPostDropdownListGuard implements CanActivate {
	constructor(private listService: ListService) {}

	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return this.listService.validateAccessToDropdownPage({ dropdownType: route.params.dropdownType });
	}
}
