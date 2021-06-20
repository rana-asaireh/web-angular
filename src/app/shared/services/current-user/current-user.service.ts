import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants';
import { UserData } from '../../models/user.model';
import { LocalStorageService } from '../local-storage/local-storage.service';

@Injectable({
	providedIn: 'root',
})
export class CurrentUserService {
	private userData = new BehaviorSubject<any>({});
	userData$ = this.userData.asObservable();
	permissions = [];
	private currentLanguage = new BehaviorSubject<any>('en');
	currentLanguage$ = this.currentLanguage.asObservable();

	constructor(private localStorageService: LocalStorageService, private router: Router) {
		// set styles link tag id
		document.querySelector('[href="styles.css"]')?.setAttribute('id', 'global-styles');
	}

	isCurrentUserLoggedIn(): boolean {
		return !!this.getUserData();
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
	getUserPermissions(): string[] {
		const userData = this.getUserData();
		let permissions: Array<string> = [];
		if (userData && !this.permissions.length && userData.user.roles) {
			for (const role of userData.user.roles) {
				permissions = permissions.concat(role.permissions.map((perm: any) => perm.name.toLocaleLowerCase()));
			}
			return permissions;
		}
		return permissions;
	}
	hasSuperAdminPermission(userPermissions: string[]): boolean {
		return userPermissions.indexOf(ADMIN_ROLES.SUPER_ADMIN) > -1;
	}

	hasPermission(permission: string): boolean {
		const userPermissions = this.getUserPermissions();
		if (userPermissions && permission) {
			return (
				userPermissions.indexOf(permission.toLocaleLowerCase()) > -1 ||
				this.hasSuperAdminPermission(userPermissions)
			);
		}
		return false;
	}

	isSuperAdmin(): boolean {
		const userPermissions = this.getUserPermissions();
		return this.hasSuperAdminPermission(userPermissions);
	}

	getUserRoles(): string[] {
		const userData = this.getUserData();
		const fixedRoles: Array<string> = [];
		if (userData && userData.user.roles) {
			for (const role of userData.user.roles) {
				if (role.fixed && role.key) {
					fixedRoles.push(role.key);
				}
			}
		}
		return fixedRoles;
	}

	hasFixedRole(role: string): boolean {
		const fixedRoles = this.getUserRoles();
		return fixedRoles.indexOf(role) > -1;
	}

	/**
	 * Set user data based where its add [local storage, session storage]
	 */
	setUserData(userData: any, rememberUser: boolean | string): void {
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
		const rememberMe = !!currentUserData;
		currentUserData = currentUserData ? currentUserData : sessionStorage.getItem('user');
		const parsedCurrentUserData = JSON.parse(currentUserData as any);
		parsedCurrentUserData.token = token;
		this.setUserData(parsedCurrentUserData, rememberMe);
	}

	// publish user data to subscribers
	updatedCurrentUser(userData: object): void {
		this.userData.next(userData);
	}

	getUserType(): string {
		return this.getUserData()?.user?.type;
	}

	isProfileCompleted(): boolean {
		return this.getUserData()?.user?.completed;
	}

	getCompleteRegistrationStep(): number {
		return this.getUserData()?.user?.complete_step;
	}

	// remove user data from storage
	removeUserData(): void {
		this.localStorageService.removeLocalStorageItem('user');
		this.localStorageService.removeSessionStorageItem('user');
	}

	logoutAndRedirect(): void {
		this.removeUserData();
		this.router.navigateByUrl('/auth');
		window.location = window.location;
	}

	// this should load from backend = user profile, to be implemented later, for now direct admins to users list
	getUserDefaultPage(): string {
		switch (this.getUserType()) {
			case 'Admin':
				if (this.isSuperAdmin() || this.hasFixedRole(FIXED_ROLES.hiring_manager.key)) {
					return 'admin/dashboard';
				} else if (
					this.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
					this.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.hasFixedRole(FIXED_ROLES.interviewer.key) ||
					this.isSuperAdmin()
				) {
					return 'admin/man-power-plan';
				} else {
					return 'admin/dropdown-values/job-seeker/sectors';
				}
			case 'Jobseeker':
				if (this.isProfileCompleted()) {
					return 'job-seeker/profile';
				} else {
					return 'job-seeker';
				}
			case 'Agency':
				return 'agency';
		}
		return '';
	}
}
