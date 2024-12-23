import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { dropDownsSchema } from '../../dropdowns-schema';

@Injectable({
	providedIn: 'root',
})
export class JobseekerDropdownListGuard implements CanActivate {
	constructor(private router: Router) {}

	canActivate(
		route: ActivatedRouteSnapshot,
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		if (!dropDownsSchema.job_post[route.params.dropdownType]) {
			this.router.navigate(['/not-found']);
			return false;
		}
		return true;
	}
}
