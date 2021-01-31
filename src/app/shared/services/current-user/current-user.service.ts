import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ADMIN_ROLES } from '../../constants';
import { UserData } from '../../models/user.model';
import { LocalStorageService } from '../local-storage/local-storage.service';

@Injectable({
	providedIn: 'root',
})
export class CurrentUserService {
	private userData = new BehaviorSubject<any>({});
	userData$ = this.userData.asObservable();

	private currentLanguage = new BehaviorSubject<any>('en');
	currentLanguage$ = this.currentLanguage.asObservable();

	constructor(private localStorageService: LocalStorageService, private router: Router) {
		// set styles link tag id
		document.querySelector('[href="styles.css"]')?.setAttribute('id', 'global-styles');
	}

	isCurrentUserLoggedIn(): boolean {
		return true;
	}

	switchLanguage(lang: string): void {
		this.currentLanguage.next(lang);
		this.localStorageService.setLocalStorageItem('language', lang);
		if (lang === 'ar') {
			document.getElementById('global-styles')?.setAttribute('href', 'styles.rtl.css');
		} else {
			document.getElementById('global-styles')?.setAttribute('href', 'styles.css');
		}
	}
	getCurrentLanguage(): string | null {
		return this.localStorageService.getLocalStorageItem('language');
	}
	getUserRoles(): string[] {
		// mock
		return [
			'admins_list',
			'admins_update',
			'admins_create',
			'admins_delete',
			'super_admin',
			'roles_list',
			'roles_delete',
			'roles_create',
		];
	}
	canAdminsCreate(): boolean {
		return this.getUserRoles().indexOf(ADMIN_ROLES.ADMINS_CREATE) > -1;
	}
	canAdminsUpdate(): boolean {
		return this.getUserRoles().indexOf(ADMIN_ROLES.ADMINS_UPDATE) > -1;
	}
	canAdminsList(): boolean {
		return this.getUserRoles().indexOf(ADMIN_ROLES.ADMINS_LIST) > -1;
	}
	canAdminsDelete(): boolean {
		return this.getUserRoles().indexOf(ADMIN_ROLES.ADMINS_DELETE) > -1;
	}
	canRolesCreate(): boolean {
		return this.getUserRoles().indexOf(ADMIN_ROLES.ROLES_CREATE) > -1;
	}
	canRolesUpdate(): boolean {
		return this.getUserRoles().indexOf(ADMIN_ROLES.ROLES_UPDATE) > -1;
	}
	canRolesList(): boolean {
		return (
			this.getUserRoles().indexOf(ADMIN_ROLES.ROLES_LIST) > -1 ||
			this.getUserRoles().indexOf(ADMIN_ROLES.SUPER_ADMIN) > -1
		);
	}
	superAdmin(): boolean {
		return this.getUserRoles().indexOf(ADMIN_ROLES.SUPER_ADMIN) > -1;
	}
	canRolesDelete(): boolean {
		return (
			this.getUserRoles().indexOf(ADMIN_ROLES.ROLES_DELETE) > -1 ||
			this.getUserRoles().indexOf(ADMIN_ROLES.SUPER_ADMIN) > -1
		);
		// const userData = this.getUserData();
		// if (userData) {
		// 	return userData.user.roles.map(role => role.name);
		// }
		// return [];
	}
	hasRole(role: string): boolean {
		const userRoles = this.getUserRoles();
		return userRoles.indexOf(role) > -1;
	}

	/**
	 * Set user data based where its add [local storage, session storage]
	 */ setUserData(userData: any, rememberUser: boolean | string): void {
		this.localStorageService.removeLocalStorageItem('user');
		this.localStorageService.removeSessionStorageItem('user');

		if (rememberUser) {
			this.localStorageService.setLocalStorageItem('user', JSON.stringify(userData));
			this.updatedCurrentUser(JSON.parse(localStorage.getItem('user') as any));
		} else {
			this.localStorageService.setSessionStorageItem('user', JSON.stringify(userData));
			this.updatedCurrentUser(JSON.parse(sessionStorage.getItem('user') as any));
		}
	}

	/**
	 * Get user data based where its add [local storage, session storage]
	 * @return observer object
	 */
	getUserData(): UserData {
		let currentUserData = localStorage.getItem('user');
		currentUserData = currentUserData ? currentUserData : sessionStorage.getItem('user');
		const parsedCurrentUserData = JSON.parse(currentUserData as any);
		this.userData.next(parsedCurrentUserData);
		return parsedCurrentUserData as UserData;
	}

	/**
	 * Get user data based where its add [local storage, session storage]
	 * @return observer object
	 */
	setToken(token: string): void {
		let currentUserData = localStorage.getItem('user');
		const rememberMe = currentUserData ? true : false;
		currentUserData = currentUserData ? currentUserData : sessionStorage.getItem('user');
		const parsedCurrentUserData = JSON.parse(currentUserData as any);
		parsedCurrentUserData.token = token;
		this.setUserData(parsedCurrentUserData, rememberMe);
	}

	// publish user data to subscribers
	updatedCurrentUser(userData: object): void {
		this.userData.next(userData);
	}

	// remove user data from storage
	removeUserData(): void {
		this.localStorageService.removeLocalStorageItem('user');
		this.localStorageService.removeSessionStorageItem('user');
	}

	logoutAndRedirect(): void {
		this.removeUserData();
		this.router.navigateByUrl('/auth');
	}
}
