import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ADMIN_ROLES } from '../../constants';
import { UserData } from '../../models/user.model';

@Injectable({
	providedIn: 'root',
})
export class CurrentUserService {
	private userData = new BehaviorSubject<any>({});
	userData$ = this.userData.asObservable();

	private currentLanguage = new BehaviorSubject<any>('en');
	currentLanguage$ = this.currentLanguage.asObservable();

	constructor() {
		// set styles link tag id
		document.querySelector('[href="styles.css"]')?.setAttribute('id', 'global-styles');
	}

	isCurrentUserLoggedIn(): boolean {
		return true;
	}

	switchLanguage(lang: string): void {
		this.currentLanguage.next(lang);
		window.localStorage.set('language', lang);
		if (lang === 'ar') {
			document.getElementById('global-styles')?.setAttribute('href', 'styles.rtl.css');
		} else {
			document.getElementById('global-styles')?.setAttribute('href', 'styles.css');
		}
	}
	getCurrentLanguage(): string | null {
		return window.localStorage.getItem('language');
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
		];
	}
	// TODO: improve this, make it one function that take permission name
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
	canRolesList(): boolean {
		return (
			this.getUserRoles().indexOf(ADMIN_ROLES.ROLES_LIST) > -1 ||
			// TODO: remove this line, no need to it
			this.getUserRoles().indexOf(ADMIN_ROLES.SUPER_ADMIN) > -1
		);
	}
	canRolesDelete(): boolean {
		return (
			this.getUserRoles().indexOf(ADMIN_ROLES.ROLES_DELETE) > -1 ||
			// TODO: remove this line, no need to it
			this.getUserRoles().indexOf(ADMIN_ROLES.SUPER_ADMIN) > -1
		);
	}

	// save user data based on login remember option
	setUserData(userData: any, rememberUser: boolean | string): void {
		window.localStorage.removeItem('user');
		window.sessionStorage.removeItem('user');

		if (rememberUser) {
			window.localStorage.setItem('user', JSON.stringify(userData));
			this.updatedCurrentUser(JSON.parse(localStorage.getItem('user') as any));
		} else {
			window.sessionStorage.setItem('user', JSON.stringify(userData));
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
		window.localStorage.removeItem('user');
		window.sessionStorage.removeItem('user');
	}
}
