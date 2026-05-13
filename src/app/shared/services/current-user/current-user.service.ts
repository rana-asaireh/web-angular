import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { Role, User, UserData } from '@shared/models/user.model';
import { LocalStorageService } from '../local-storage/local-storage.service';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { finalize, map } from 'rxjs/operators';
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
import { GOOGLE_TAGS_EVENTS } from '@shared/constants/google-tags-manager';
import { DataLayer } from '@shared/models/tags-manager-data-layer';
import { GoogleTagManagerService } from 'angular-google-tag-manager';
import { ApiResponse } from '@shared/models/api-response';
import { NextJsIntegrationService } from '@new-version-app/services/next-js-integration.service';
import { GlobalSyncService } from '../global-sync.service';
import { NEW_VERSION_ROUTES_MAPPER } from '@new-version-app/constants/routes.constants';
import { getCurrentLanguage } from '@shared/utilities/helpers';
import { Router } from '@angular/router';
import { isScreenVisible } from '@shared/utilities/screen-visibility.util';
import { SCREEN_KEYS, ROUTE_SCREEN_KEY_MAP } from '@shared/constants/screen-visibility';

declare global {
	interface Window {
		dataLayer: DataLayer[];
	}
}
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
	hostname = window.location.hostname;
	currentUserDataSetId?: number;

	constructor(
		private localStorageService: LocalStorageService,
		private injector: Injector,
		private http: HttpClient,
		private router: Router,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private gtmService: GoogleTagManagerService,
		private nextJsIntegrationService: NextJsIntegrationService,
		private globalSync: GlobalSyncService,
	) {
		this.currentUserDataSetId = this.getUserData()?.userDataSetId;
	}

	async switchPreferredLanguage(lang: string): Promise<void> {
		await firstValueFrom(this.dictionaryLanguagesService.setPreferredDictionaryLanguage(lang));
		this.onSwitchPreferredLanguage(lang);
	}

	onSwitchPreferredLanguage(lang: string) {
		this.localStorageService.setLocalStorageItem('language', lang);
		const currentUrl = new URL(location.href);
		if (currentUrl?.searchParams?.get('lang')) {
			currentUrl.searchParams.set('lang', lang);
			location.replace(currentUrl.toString());
		} else {
			location.reload();
		}
	}

	isCurrentUserLoggedIn(): boolean {
		return !!this.getUserData();
	}

	// TODO: we should receive language object not just string
	async switchLanguage(
		lang: string,
		options?: {
			sync?: boolean;
		},
	): Promise<void> {
		const shouldSync = options?.sync ?? true;
		const currentLang = this.getCurrentLanguage();

		// i think here we need to reload the page
		// If same language, just apply locally without reload / sync
		if (lang === currentLang) {
			this.localStorageService.setLocalStorageItem('language', lang);
			this.currentLanguage.next(lang);
			this.translationService = this.injector.get(TranslateService);
			this.translationService?.use(lang);

			if (this.getCurrentLanguage() === LANGUAGE.AR) {
				this.addRTL();
			} else {
				this.removeRTL();
			}
			return;
		}

		// Only here we sync across tabs
		if (shouldSync) {
			this.globalSync.broadcast('locale-change', {
				newLocale: lang,
			});
		}

		// Same logic as before
		if (this.isCurrentUserLoggedIn()) {
			await this.switchPreferredLanguage(lang);
		} else {
			this.onSwitchPreferredLanguage(lang);
		}
	}

	addRTL(): void {
		document.querySelector('html')?.setAttribute('dir', 'rtl');
		if (!document.querySelectorAll("link[rel='stylesheet'].rtl, style.rtl").length) {
			const element = document.createElement('link');
			element.setAttribute('rel', 'stylesheet');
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

	hasAnyRole({ roles }: { roles?: string[] }): boolean {
		const currentUserRoles = (this.getUserData()?.user?.roles || []) as Role[];
		const roleKeys = currentUserRoles
			.map(role => role._id)
			.filter((roleKey): roleKey is string => Boolean(roleKey));
		return roles?.some(roleKey => roleKeys.includes(roleKey)) || false;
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
	setUserData(userData: UserData, rememberUser: boolean | string, setUserCookie = true, callback?: () => void): void {
		const shouldRemember = Boolean(rememberUser);
		const updatedUserData = {
			...userData,
			user: {
				...userData.user,
				type: userData.user.type === 'Client' ? USER_TYPES.COMPANY : userData.user.type,
			},
		};
		const handleUserDataProcess = () => {
			this.clearUserDataAndSessionFromLocalStorage();

			if (shouldRemember) {
				this.localStorageService.setLocalStorageItem('user', JSON.stringify(updatedUserData));
				this.updatedCurrentUser(JSON.parse(localStorage.getItem('user') as any));
			} else {
				this.localStorageService.setSessionStorageItem('user', JSON.stringify(updatedUserData));
				this.updatedCurrentUser(JSON.parse(sessionStorage.getItem('user') as any));
			}
			callback?.();
		};
		if (setUserCookie) {
			this.setUserCookieForNextJs({
				userData: updatedUserData,
				rememberMe: shouldRemember,
				callback: handleUserDataProcess,
			});
		} else {
			handleUserDataProcess();
		}

		this.profilePictureObservable.next(updatedUserData.user?.profile_picture);
	}

	handleUserDataSetId(userData: UserData): void {
		const random = Math.random();
		this.currentUserDataSetId = random;
		userData.userDataSetId = random;
	}

	/**
	 * Sets user cookie for Next.js integration with automatic error handling
	 * Uses finalize to ensure it doesn't affect the main login process
	 */
	private setUserCookieForNextJs({
		userData,
		rememberMe,
		callback,
	}: {
		userData: UserData;
		rememberMe: boolean;
		callback?: () => void;
	}): void {
		this.nextJsIntegrationService.setCurrentUserCookie({ userData, rememberMe }).subscribe(() => {
			if (callback) {
				callback();
			}
		});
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

	getUserId(): string {
		return this.getUserData()?.user?._id;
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
		this.setUserData(parsedCurrentUserData, rememberMe, false);
	}

	setProfilePicture(profilePicture: string): void {
		const currentUserData = this.getUserData();
		currentUserData.user.profile_picture = profilePicture;
		const rememberMe = !!currentUserData;
		this.setUserData(currentUserData, rememberMe, true, () => this.profilePictureObservable.next(profilePicture));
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
	handleUserLoggingOut({
		isLogoutClick = true,
		withNavigationToAuth = true,
		path = '/auth',
		callback,
	}: {
		isLogoutClick?: boolean;
		withNavigationToAuth?: boolean;
		path?: string;
		callback?: () => void;
	}): void {
		if (isLogoutClick) {
			this.pushDataLayer({
				event: GOOGLE_TAGS_EVENTS.USER_LOGOUT,
			});
		}
		this.logOutSession({ refresh_token: this.getUserData()?.refresh_token }).subscribe(() => {
			this.removeUserDataFromLocalStorage();
			this.nextJsIntegrationService
				.deleteCookie({ cookieName: 'CURRENT_USER' })
				.pipe(
					finalize(() => {
						if (withNavigationToAuth) {
							window.location.href = `${window.location.origin}${path}`;
						}
						callback?.();
					}),
				)
				.subscribe();
			this.pushDataLayer({ event: GOOGLE_TAGS_EVENTS.CLEAR_DATA });
		});
	}
	logOutSession({
		sessionId,
		refresh_token,
	}: {
		sessionId?: string;
		refresh_token?: string;
	}): Observable<ApiResponse> {
		let url = apiPaths.auth.logoutUserSession;
		// If refresh_token is passed to the method, we are logging out the current session.
		// Otherwise, we are logging out another session.
		// If sessionId is not passed to the method, we are logging out the current session.
		// Otherwise, we are logging out another session.
		if (sessionId) {
			url += `?session_id=${sessionId}`;
		}
		return this.http.put(url, { refresh_token });
	}

	logOutAllSessions(): Observable<ApiResponse> {
		return this.http.put(apiPaths.auth.logoutUserAllSessions, {});
	}

	removeUserDataFromLocalStorage() {
		this.localStorageService.removeLocalStorageItem('user');
		this.localStorageService.removeSessionStorageItem('user');
		localStorage.removeItem('lastActivityTime');
	}

	getAvailableLanguages(): Observable<any> {
		return this.http.get(apiPaths.languages.getAvailableLanguages).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	handelNavigation({ route }: { route: string }): void {
		const newVersionRouteForStatic = NEW_VERSION_ROUTES_MAPPER[route];
		if (newVersionRouteForStatic) {
			const lang = getCurrentLanguage();
			window.location.href = `/${lang}${newVersionRouteForStatic}`;
			return;
		}
		this.router.navigate([route]);
	}
	redirectToDefaultPage(): void {
		const defaultPage = this.getUserDefaultPage();
		this.handelNavigation({ route: defaultPage });
	}

	getUserDefaultPage(switchToClassicUi = false): string {
		const userData = this.getUserData()?.user;
		switch (this.getUserType()) {
			case USER_TYPES.ADMIN: {
				const screenVisibility = this.websiteSettings?.screen_visibility;

				if (
					isScreenVisible({ screenVisibility, key: SCREEN_KEYS.DASHBOARD }) &&
					(this.isSuperAdmin() ||
						this.isSiteManager() ||
						this.isSiteEmployer() ||
						this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW) ||
						this.haveDashboardPermissions())
				) {
					if (switchToClassicUi) {
						return 'admin/dashboard';
					}
					return this.getDashboardDefaultPage();
				}

				if (
					this.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
					!this.hasFixedRole(FIXED_ROLES.recruiter.key)
				) {
					if (
						isScreenVisible({ screenVisibility, key: SCREEN_KEYS.SHARED_PROFILE_SCREEN }) &&
						userData?.can_receive_applicant
					) {
						return 'admin/man-power-plan/shared-profiles';
					}
					if (isScreenVisible({ screenVisibility, key: SCREEN_KEYS.JOB_SCREEN })) {
						return '/admin/man-power-plan/jobs-requisitions';
					}
				}
				if (
					isScreenVisible({ screenVisibility, key: SCREEN_KEYS.JOB_SCREEN }) &&
					(this.hasFixedRole(FIXED_ROLES.recruiter.key) || this.hasPermission(ADMIN_ROLES.JOB_POST_TAB_VIEW))
				) {
					return 'admin/man-power-plan/budget-vacancies';
				}
				if (
					isScreenVisible({ screenVisibility, key: SCREEN_KEYS.SHARED_APPLICANTS_SCREEN }) &&
					this.hasFixedRole(FIXED_ROLES.officer.key)
				) {
					return 'admin/man-power-plan/shared-applicants/pending';
				}
				if (
					isScreenVisible({ screenVisibility, key: SCREEN_KEYS.INTERVIEWS_SCREEN }) &&
					this.hasFixedRole(FIXED_ROLES.interviewer.key)
				) {
					return 'admin/man-power-plan/interviews/upcoming';
				}
				if (
					isScreenVisible({ screenVisibility, key: SCREEN_KEYS.JOB_SCREEN }) &&
					this.hasFixedRole(FIXED_ROLES.business_partner.key)
				) {
					return 'admin/man-power-plan/published-jobs';
				} else {
					const firstAccessibleRouteBasedOnRoles: string | undefined = Object.entries(ROLES_NAVIGATIONS).find(
						([role, path]) =>
							isScreenVisible({ screenVisibility, key: ROUTE_SCREEN_KEY_MAP[path] }) &&
							this.hasPermission(role),
					)?.[1];
					if (firstAccessibleRouteBasedOnRoles) {
						return firstAccessibleRouteBasedOnRoles;
					} else {
						const firstAccessibleRouteBasedOnWebsiteSettings = Object.entries(
							ROLES_NAVIGATIONS_FROM_WEBSITE_SETTINGS,
						).find(
							([role, { key }]) =>
								isScreenVisible({ screenVisibility, key }) &&
								(this.websiteSettings[key] || this.websiteSettings[key]?.enabled) &&
								this.hasPermission(role),
						)?.[1].link;

						return firstAccessibleRouteBasedOnWebsiteSettings || 'admin/no-permission';
					}
				}
			}
			case USER_TYPES.COMPANY: {
				const screenVisibility = this.websiteSettings?.screen_visibility;
				if (isScreenVisible({ screenVisibility, key: SCREEN_KEYS.GRADUATES })) {
					return '/graduates/search';
				}
				return '';
			}
			case USER_TYPES.JOB_SEEKER:
				if (!userData.confirmation_date) {
					return 'auth/consent-confirmation';
				} else if (userData.completed) {
					const screenVisibility = this.websiteSettings?.screen_visibility;
					return isScreenVisible({ screenVisibility, key: SCREEN_KEYS.MY_PROFILE })
						? 'job-seeker/profile'
						: `job-seeker/jobs/${
								this.websiteSettings?.hide_jobs_from_candidate_side ? 'my-jobs' : 'all-jobs'
						  }`;
				} else {
					//TODO:: to be removed later
					const path = switchToClassicUi ? 'job-seeker/' : 'auth/';
					if (this.getRegistrationForm()) {
						return this.showDynamicRegistrationForm()
							? (switchToClassicUi ? '' : path) + 'job-seeker'
							: path + 'complete-registration';
					} else {
						// show registration forms list to select from in case upload CV
						return path + 'registration-forms-list';
					}
				}
			case USER_TYPES.AGENCY:
				return `agency/agency-details/${this.getUserData().user._id}/shared-jobs`;
			case USER_TYPES.SYSTEM:
				return 'system-admin/website-settings';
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

	isBusinessPartner(): boolean {
		return this.hasFixedRole(FIXED_ROLES_KEYS.BUSINESS_PARTNER);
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
	setMultiFactorAuthentication({ isMfaEnabled }: { isMfaEnabled: boolean }): void {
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

	getUserDashboardAnalyticsPermissions(): { [key: string]: boolean } {
		const seeAllDashboardSectionsPermission = this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW);
		return {
			[ADMIN_ROLES.DASHBOARD_FILTER_CONTROL]: this.hasPermission(ADMIN_ROLES.DASHBOARD_FILTER_CONTROL),
			[ADMIN_ROLES.DASHBOARD_VIEW_PUBLISHED_JOBS_BREAKDOWN_AND_ACTIVE_JOBS_AGEING]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_PUBLISHED_JOBS_BREAKDOWN_AND_ACTIVE_JOBS_AGEING) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVE_VACANCIES_BREAKDOWN_AND_VACANCY_ANALYSIS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_ACTIVE_VACANCIES_BREAKDOWN_AND_VACANCY_ANALYSIS) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS_STATUS_AND_CANDIDATE_SEARCHES]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS_STATUS_AND_CANDIDATE_SEARCHES) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_APPLICATION_STATS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_APPLICATION_STATS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_BY_COUNTRIES_AND_CITIES]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOBS_BY_COUNTRIES_AND_CITIES) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVITIES]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_ACTIVITIES) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_APPLICANTS_ANALYSIS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_APPLICANTS_ANALYSIS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_DETAILS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOBS_DETAILS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_OFFERS_DETALIS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_OFFERS_DETALIS) || seeAllDashboardSectionsPermission,

			[ADMIN_ROLES.DASHBOARD_VIEW_CURRENT_HIRING_STATUS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_CURRENT_HIRING_STATUS) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_FUNNEL]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_FUNNEL) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_LENGTH_OF_RECRUITMENT_PROCESS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_LENGTH_OF_RECRUITMENT_PROCESS) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_METRICS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_METRICS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_CONVERSIONS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_CONVERSIONS) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_SOON_TO_EXPIRE_JOBS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_SOON_TO_EXPIRE_JOBS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_RECENTLY_ADDED_JOBS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_RECENTLY_ADDED_JOBS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_LAST_STAGE_STATUS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_LAST_STAGE_STATUS) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOB_SOURCING_CHANNELS]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOB_SOURCING_CHANNELS) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_EXPORT_TO_EXCEL]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_EXPORT_TO_EXCEL) || seeAllDashboardSectionsPermission,
		};
	}

	getUserDashboardRequistionPermissions(): { [key: string]: boolean } {
		const seeAllDashboardSectionsPermission = this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW);
		return {
			[ADMIN_ROLES.DASHBOARD_VIEW_BUDGETED_VACANCIES]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_BUDGETED_VACANCIES) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_TIME_TO_APPROVE_REQUISITION]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_AVERAGE_TIME_TO_APPROVE_REQUISITION) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_REQUESTED_VACANCIES]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_REQUESTED_VACANCIES) || seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_AND_REQUISITION_TIME_CALCULATION]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOBS_AND_REQUISITION_TIME_CALCULATION) ||
				seeAllDashboardSectionsPermission,
			[ADMIN_ROLES.DASHBOARD_VIEW_JOB_REQUISITION_BREAKDOWN]:
				this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW_JOB_REQUISITION_BREAKDOWN) ||
				seeAllDashboardSectionsPermission,
		};
	}

	getUserDashboardCandidateAnalyticsPermissions(): { [key: string]: boolean } {
		const seeAllDashboardSectionsPermission = this.hasPermission(ADMIN_ROLES.DASHBOARD_VIEW);
		return {
			[ADMIN_ROLES.DASHBORD_ITEM_VIEW_CANDIDATE_ANALYTICS]:
				this.hasPermission(ADMIN_ROLES.DASHBORD_ITEM_VIEW_CANDIDATE_ANALYTICS) ||
				seeAllDashboardSectionsPermission,
		};
	}

	getUserDashboardPermissions(): { [key: string]: boolean } {
		const permissions: { [key: string]: boolean } = {
			...this.getUserDashboardAnalyticsPermissions(),
			...this.getUserDashboardRequistionPermissions(),
			...this.getUserDashboardCandidateAnalyticsPermissions(),
		};
		permissions.viewjobVacancyStats =
			permissions[ADMIN_ROLES.DASHBOARD_VIEW_EXPIRED_JOBS_STATUS_AND_CANDIDATE_SEARCHES] ||
			permissions[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVE_VACANCIES_BREAKDOWN_AND_VACANCY_ANALYSIS] ||
			permissions[ADMIN_ROLES.DASHBOARD_VIEW_PUBLISHED_JOBS_BREAKDOWN_AND_ACTIVE_JOBS_AGEING];
		permissions.viewJobsByCountriesAndCities =
			permissions[ADMIN_ROLES.DASHBOARD_VIEW_JOBS_BY_COUNTRIES_AND_CITIES] ||
			permissions[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVITIES];

		return permissions;
	}

	haveDashboardPermissions(): boolean {
		return Object.values(this.getUserDashboardPermissions()).some(permission => permission);
	}

	haveDashboardAnalyticsPermissions(): boolean {
		return Object.values(this.getUserDashboardAnalyticsPermissions()).some(permission => permission);
	}

	haveDashboardRequisitionPermissions(): boolean {
		return Object.values(this.getUserDashboardRequistionPermissions()).some(permission => permission);
	}

	haveDashboardCandidateAnalyticsPermissions(): boolean {
		return Object.values(this.getUserDashboardCandidateAnalyticsPermissions()).some(permission => permission);
	}

	getDashboardDefaultPage(): string {
		if (this.haveDashboardAnalyticsPermissions()) {
			return '/admin/dashboard/job-analytics';
		}
		if (this.haveDashboardCandidateAnalyticsPermissions()) {
			return '/admin/dashboard/candidate-analytics';
		}
		return '/admin/dashboard/job-requisitions';
	}

	public pushDataLayer({ event, stack_trace, error_occurred_message, click_text, platform, language }: DataLayer) {
		return;
		const { email, date_of_birth, driving_license, mobile_number, full_name, _id: userId } =
			this.getUserData()?.user || {};
		const manipulatedEmail = email?.replace('@', '_at_');
		this.gtmService.pushTag({
			event,
			user_id: manipulatedEmail ? `${manipulatedEmail}_${userId}_${this.hostname}` : undefined,
			user_email: manipulatedEmail,
			date_of_birth,
			driving_license,
			mobile_number,
			user_name: full_name,
			stack_trace,
			error_occurred_message,
			click_text,
			platform,
			language,
		});
	}

	addGtmToDom(): void {
		this.gtmService.addGtmToDom();
	}

	getUserAuthenticationPage(): string {
		const isUserAdmin = [USER_TYPES.ADMIN, USER_TYPES.SYSTEM].includes(this.getUserType());
		const isSeparateAdminFeatureEnabled = this.websiteSettings.separate_users_login_enabled && isUserAdmin;
		return `/auth${isSeparateAdminFeatureEnabled ? '/admin' : ''}`;
	}

	updateUserDataInLocalStorage(dataToUpdate: { full_name: string; middle_name: string }): void {
		const { token, user, refresh_token } = this.getUserData();
		this.setUserData({ token, refresh_token, user: { ...user, ...dataToUpdate } }, true);
	}

	pushLoginEventToDataLayer(): void {
		this.pushDataLayer({
			event: GOOGLE_TAGS_EVENTS.USER_LOGIN,
		});
	}

	isLoggedInAndNotJobSeeker(): boolean {
		return this.isCurrentUserLoggedIn() && this.getUserType() !== USER_TYPES.JOB_SEEKER;
	}

	isSystemUser(): boolean {
		return this.getUserType() === USER_TYPES.SYSTEM;
	}
}
