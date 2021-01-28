import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { CurrentUserService } from 'src/app/shared/services/current-user/current-user.service';

@Injectable({
  providedIn: 'root'
})
export class CreateGuard implements CanActivate {
  constructor(private currentUserService: CurrentUserService) {}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.currentUserService.canRolesCreate() || this.currentUserService.canRolesUpdate();
  }
  
}
