import { Injectable } from '@angular/core';
import { CanActivate, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { PermissionsService } from '../services/permissions.service';

@Injectable({
	providedIn: 'root',
})
export class CandidateProfileGuard implements CanActivate {
	constructor(private permissionsService: PermissionsService) {}
	canActivate(): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return this.permissionsService.canAccessCandidateProfile();
	}
}
