import { Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, UserData } from '@shared/models/user.model';
import { LocalStorageService } from '../local-storage/local-storage.service';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import {
	ADMIN_ROLES,
	FIXED_ROLES,
	FIXED_ROLES_KEYS,
	ROLES_NAVIGATIONS,
	ROLES_NAVIGATIONS_FROM_WEBSITE_SETTINGS,
} from '@shared/constants/roles';
import { USER_TYPES } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
@Injectable({
	providedIn: 'root',
})
export class CurrentUserService {
	translationService: TranslateService | null = null;
	private userData = new BehaviorSubject<any>({});
	userData$ = this.userData.asObservable();
	private profilePictureObservable = new BehaviorSubject<any>({});
	profilePictureObservable$ = this.profilePictureObservable.asObservable();
	permissions = [];
	// TODO: unify default language between here and translation service app module
	private currentLanguage = new BehaviorSubject<any>('ar');
	currentLanguage$ = this.currentLanguage.asObservable();
	headObserver: MutationObserver | null = null;
	isDynamicRegistrationForm = false;
	defaultLanguage = '';
	websiteSettings!: WebsiteSettings;

	constructor(
		private localStorageService: LocalStorageService,
		private router: Router,
		private injector: Injector,
		private http: HttpClient,
		private dictionaryLanguagesService: DictionaryLanguagesService,
	) {}

	switchPreferredLanguage(lang: string): void {
		this.dictionaryLanguagesService.setPreferredDictionaryLanguage(lang).subscribe(() => {
			this.onSwitchPreferredLanguage(lang);
		});
	}

	onSwitchPreferredLanguage(lang: string) {
		this.localStorageService.setLocalStorageItem('language', lang);
		location.reload();
	}

	isCurrentUserLoggedIn(): boolean {
		return !!this.getUserData();
	}
	// TODO: we should receive language object not just string
	switchLanguage(lang: string): void {
		// i think here we need to reload the page
		if (lang !== this.getCurrentLanguage()) {
			if (this.isCurrentUserLoggedIn()) {
				this.switchPreferredLanguage(lang);
			} else {
				this.onSwitchPreferredLanguage(lang);
			}
			return;
		}
		this.localStorageService.setLocalStorageItem('language', lang);
		this.currentLanguage.next(lang);
		this.translationService = this.injector.get(TranslateService);
		this.translationService?.use(lang);
		// TODO: we need check direction property in language object not the language itself
		if (this.getCurrentLanguage() === LANGUAGE.AR) {
			this.addRTL();
		} else {
			this.removeRTL();
		}
	}

	addRTL(): void {
		document.querySelector('html')?.setAttribute('dir', 'rtl');
		if (!document.querySelectorAll("link[rel='stylesheet'].rtl, style.rtl").length) {
			const styleHref = 'styles.rtl.css';
			const element = document.createElement('link');
			element.setAttribute('rel', 'stylesheet');
			element.setAttribute('href', styleHref);
			element.classList.add('rtl');
			document.head.appendChild(element);
		}
	}

	removeRTL(): void {
		// remove rtl
		document.querySelector('html')?.setAttribute('dir', 'ltr');
		const element = document.querySelector("link[rel='stylesheet'].rtl");
		const styleHref = element?.getAttribute('href');
		if ((styleHref && styleHref?.includes('rtl')) || element?.classList.contains('rtl')) {
			element?.parentNode?.removeChild(element);
		}
	}

	getCurrentLanguage(): string {
		// TODO: read from user data then from local storage
		return (
			this.localStorageService.getLocalStorageItem('language') ||
			([LANGUAGE.EN, LANGUAGE.AR].includes(this.defaultLanguage) ? this.defaultLanguage : LANGUAGE.EN)
		);
	}
	getUserPermissions(user?: User): string[] {
		if (!user) {
			user = this.getUserData()?.user;
		}
		let permissions: Array<string> = [];
		if (user && !this.permissions.length && user?.roles) {
			for (const role of user.roles) {
				permissions = permissions.concat(role.permissions.map((perm: any) => perm.name.toLocaleLowerCase()));
			}
			return permissions;
		}
		return permissions;
	}

	hasSuperAdminPermission(userPermissions: string[]): boolean {
		return userPermissions.indexOf(ADMIN_ROLES.SUPER_ADMIN) > -1;
	}

	hasPermission(permission: string, user?: User): boolean {
		const userPermissions = this.getUserPermissions(user);
		if (userPermissions && permission) {
			return (
				userPermissions.indexOf(permission.toLocaleLowerCase()) > -1 ||
				this.hasSuperAdminPermission(userPermissions)
			);
		}
		return false;
	}

	isSuperAdmin(user?: User): boolean {
		const userPermissions = this.getUserPermissions(user);
		return this.hasSuperAdminPermission(userPermissions);
	}

	isSiteManager(user?: User): boolean {
		return (
			this.getUserData()?.user?.multi_employer_enabled &&
			(this.getUserData()?.user?.is_site_manager || this.hasPermission(ADMIN_ROLES.SITE_MANAGER_ADMIN, user))
		);
	}

	isSiteEmployer(user?: User): boolean {
		return (
			this.getUserData()?.user?.multi_employer_enabled &&
			(!!this.getUserData()?.user?.employer_info || this.hasPermission(ADMIN_ROLES.EMPLOYER_ADMIN, user))
		);
	}

	isEmployerSystem(): boolean {
		return this.getUserData()?.user?.multi_employer_enabled && this.isEmployerUser();
	}

	isEmployerUser(): boolean {
		return !!(this.getUserData()?.user?.employer_info || this.getUserData()?.user?.employer);
	}

	isDefaultSystem(): boolean {
		return !this.getUserData()?.user?.multi_employer_enabled;
	}

	isSiteMangerSystem(): boolean {
		return this.getUserData()?.user?.multi_employer_enabled && !this.isEmployerUser();
	}

	getUserRoles(user?: User): string[] {
		const userData = this.getUserData();
		const fixedRoles: Array<string> = [];
		if (!user) {
			user = userData?.user;
		}
		if (user && user.roles) {
			for (const role of user.roles) {
				if (role.fixed && role.key) {
					fixedRoles.push(role.key);
				}
			}
		}
		return fixedRoles;
	}

	hasFixedRole(role: string, user?: User): boolean {
		const fixedRoles = this.getUserRoles(user);
		return fixedRoles.indexOf(role) > -1;
	}

	hasOnlyOneFixedRole(role: string): boolean {
		const fixedRoles = this.getUserRoles();
		return fixedRoles.length === 1 && fixedRoles[0] === role;
	}

	/**
	 * Set user data based where its add [local storage, session storage]
	 */
	setUserData(userData: any, rememberUser: boolean | string): void {
		this.clearUserDataAndSessionFromLocalStorage();

		if (rememberUser) {
			this.localStorageService.setLocalStorageItem('user', JSON.stringify(userData));
			this.updatedCurrentUser(JSON.parse(localStorage.getItem('user') as any));
		} else {
			this.localStorageService.setSessionStorageItem('user', JSON.stringify(userData));
			this.updatedCurrentUser(JSON.parse(sessionStorage.getItem('user') as any));
		}
		this.profilePictureObservable.next(userData.user?.profile_picture);
	}

	// clear user data and session from localStorage
	clearUserDataAndSessionFromLocalStorage(): void {
		this.localStorageService.removeLocalStorageItem('user');
		this.localStorageService.removeSessionStorageItem('user');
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

	setProfilePicture(profilePicture: string): void {
		const currentUserData = this.getUserData();
		currentUserData.user.profile_picture = profilePicture;
		const rememberMe = !!currentUserData;
		this.setUserData(currentUserData, rememberMe);
		this.profilePictureObservable.next(profilePicture);
	}

	// publish user data to subscribers
	updatedCurrentUser(userData: object): void {
		this.userData.next(userData);
	}

	showDynamicRegistrationForm(): boolean | undefined {
		return this.getUserData()?.user?.registration_form?.dynamic_registration_form;
	}

	getUserType(): string {
		return this.getUserData()?.user?.type;
	}

	isProfileCompleted(): boolean {
		const userData = this.getUserData()?.user;
		return userData?.completed && !!userData?.confirmation_date;
	}

	getRegistrationForm(): string | undefined {
		return this.getUserData()?.user?.registration_form;
	}

	getCompleteRegistrationStep(): number {
		return this.getUserData()?.user?.complete_step;
	}

	// remove user data from storage
	removeUserData(): void {
		this.localStorageService.removeLocalStorageItem('user');
		this.localStorageService.removeSessionStorageItem('user');
		localStorage.removeItem('lastActivityTime');
	}

	logoutAndRedirect(): void {
		this.removeUserData();
		this.router.navigateByUrl('/auth');
		window.location = window.location;
	}

	getAvailableLanguages(): Observable<any> {
		return this.http.get(apiPaths.languages.getAvailableLanguages).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getUserDefaultPage(): string {
		switch (this.getUserType()) {
			case USER_TYPES.ADMIN:
				if (
					this.isSuperAdmin() ||
					this.isSiteManager() ||
					this.isSiteEmployer() ||
					this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW) ||
					Object.values(this.getUserDashboardPermissions()).some(permission => permission)
				) {
					return '/admin/dashboard';
				} else if (
					this.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
					!this.hasFixedRole(FIXED_ROLES.recruiter.key)
				) {
					return '/admin/man-power-plan/shared-profiles';
				} else if (
					this.hasFixedRole(FIXED_ROLES.recruiter.key) ||
					this.hasFixedRole(FIXED_ROLES.interviewer.key) ||
					this.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW) ||
					this.hasFixedRole(FIXED_ROLES.officer.key) ||
					this.isSuperAdmin()
				) {
					return '/admin/man-power-plan';
				} else {
					const path: string | undefined = Object.entries(ROLES_NAVIGATIONS).find(role =>
						this.hasPermission(role[0]),
					)?.[1];
					if (path) {
						return path;
					} else {
						const link: string | undefined = Object.entries(ROLES_NAVIGATIONS_FROM_WEBSITE_SETTINGS).find(
							role =>
								(this.websiteSettings[role[1].key] || this.websiteSettings[role[1].key]?.enabled) &&
								this.hasPermission(role[0]),
						)?.[1].link;
						return link || '/admin/no-permission';
					}
				}
			case USER_TYPES.JOB_SEEKER:
				const userData = this.getUserData().user;
				if (!userData.confirmation_date) {
					return 'job-seeker/confirmation';
				} else if (userData.completed) {
					return '/job-seeker/profile';
				} else {
					if (this.getRegistrationForm()) {
						return this.showDynamicRegistrationForm() ? '/job-seeker' : '/job-seeker/complete-registration';
					} else {
						// show registration forms list to select from in case upload CV
						return '/job-seeker/registration-forms-list';
					}
				}
			case USER_TYPES.AGENCY:
				return `/agency/agency-details/${this.getUserData().user._id}`;
			case USER_TYPES.SYSTEM:
				return '/system-admin/website-settings';
		}
		return '';
	}

	/**
	 * check if the current user roles has recruiter
	 * @returns boolean
	 */
	isRecruiter(): boolean {
		return this.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER);
	}

	/**
	 * check if the current user roles has hiring manager
	 * @returns boolean
	 */
	isHiringManager(user?: User): boolean {
		return this.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER, user);
	}

	/**
	 * check if the current user roles has interviewer
	 * @returns boolean
	 */
	isInterviewer(): boolean {
		return this.hasFixedRole(FIXED_ROLES_KEYS.INTERVIEWER);
	}

	/**
	 * check if the current user roles has onboarding
	 * @returns boolean
	 */
	isOnBoarding(): boolean {
		return this.hasFixedRole(FIXED_ROLES_KEYS.OFFICER);
	}

	/**
	 * check if the current user enabled Multi-factor authentication
	 * @returns boolean
	 */
	isMultiFactorAuthenticated(): boolean {
		return this.getUserData()?.user?.multi_factor_authentication_enabled;
	}
	/**
	 * set user's multi-factor authentication true or false
	 * @returns void
	 */
	setMultiFactorAuthentication(isMfaEnabled: boolean): void {
		const currentUserData = this.getUserData();
		currentUserData.user.multi_factor_authentication_enabled = isMfaEnabled;
		const rememberMe = !!currentUserData;
		this.setUserData(currentUserData, rememberMe);
	}

	canDoActionOnJobApplication(): boolean {
		return (
			this.isSuperAdmin() ||
			this.isSiteEmployer() ||
			this.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			this.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)
		);
	}

	/**
	 * get user data
	 * @return Observable
	 */

	getCurrentUserDataAPI(): Observable<UserData> {
		return this.http.get<UserData>(apiPaths.auth.me).pipe(
			map((userData: UserData) => {
				return userData;
			}),
		);
	}

	getUserDashboardPermissions(): { [key: string]: boolean } {
		const seeAllDashboardSectionsPermission = this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW);
		return {
			[ADMIN_ROLES.DASHBOARD_VIEW_ADVANCED_FILTER]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_ADVANCED_FILTER) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_DETAILS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOBS_DETAILS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_APPLICATIONS_DETAILS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_APPLICATIONS_DETAILS) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_TOTAL_NO_OF_JOB_VIEWS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_TOTAL_NO_OF_JOB_VIEWS) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_TOTAL_NO_OF_JOB_APPLICATION]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_TOTAL_NO_OF_JOB_APPLICATION) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_APPLICATION_RATIO]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_APPLICATION_RATIO) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_REJECTED_OFFERS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_REJECTED_OFFERS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_MAP]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_MAP) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_TOTAL_NO_OF_REQUISITION]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_TOTAL_NO_OF_REQUISITION) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_PUBLISH_JOBS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_PUBLISH_JOBS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_TOP_KEYWORD_SEARCHES_RUN]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_TOP_KEYWORD_SEARCHES_RUN) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_CANDIDATE_SEARCHES_RUN]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_CANDIDATE_SEARCHES_RUN) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_DELAYED_VACANCIES]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_DELAYED_VACANCIES) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_VIEWS_JOB_POST]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_VIEWS_JOB_POST) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_APPLICANT_JOB_POST]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_APPLICANT_JOB_POST) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOB_POSTING]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOB_POSTING) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_APPLICATIONS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOBS_APPLICATIONS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_APPLICATIONS_DATA_ANALYST]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_APPLICATIONS_DATA_ANALYST) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_FUNNEL_ANALYTICS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_FUNNEL_ANALYTICS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_COST_HIRE]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_COST_HIRE) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_DAYS_TO_HIRE]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_DAYS_TO_HIRE) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_HIRING_SOURCE]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_HIRING_SOURCE) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_HIRING_TYPE]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_HIRING_TYPE) || seeAllDashboardSectionsPermission,
		};
	}

	getUserAuthenticationPage(): string {
		const isUserAdmin = [USER_TYPES.ADMIN, USER_TYPES.SYSTEM].includes(this.getUserType());
		const isSeparateAdminFeatureEnabled = this.websiteSettings.separate_users_login_enabled && isUserAdmin;
		return `/auth${isSeparateAdminFeatureEnabled ? '/admin' : ''}`;
	}
}
