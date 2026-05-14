import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { User } from '@shared/models/user.model';
import { PRIMARY_OUTLET, Router, UrlSegment, UrlSegmentGroup, UrlTree } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { DEFAULT_USER_LOGO_CLASS, USER_TYPES } from '@shared/constants/users';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { NgbDropdown } from '@ng-bootstrap/ng-bootstrap';
import { BREAK_POINTS } from '@shared/constants/general';
import { SocketService } from '@shared/services/socket/socket.service';
import { RolesService } from '@modules/admin/roles/services/roles.service';
import { GlobalSyncService } from '@shared/services/global-sync.service';
import { LOGIN_SOURCE } from '@shared/constants/website-settings';
import { isScreenVisible } from '@shared/utilities/screen-visibility.util';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';

@Component({
	selector: 'hyr-user-card',
	templateUrl: './user-card.component.html',
	styleUrls: ['./user-card.component.scss'],
})
export class UserCardComponent implements OnInit {
	@Input() isOnLandingPage = true;
	user: User | null = null;
	userRole = '';
	userLogo = '';
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;
	userLogoLoadingError = false;
	userTypes = USER_TYPES;
	imageLoaded = false;
	location = location;
	showUserDrawer = false;
	document = document;
	websiteSettings!: WebsiteSettings;
	isJobseekerViewShown = false;
	USER_TYPES = USER_TYPES;
	userSwitch!: DynamicInput;
	isAdminOnSystem = false;
	isJobseekerOnSystemOrRegistration = false;
	isUserOnSettingsPage = false;
	userFullName = '';
	userSettingsRoute = '';
	isJobSeekerProfileVisible = false;

	constructor(
		public currentUserService: CurrentUserService,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private socketService: SocketService,
		private rolesService: RolesService,
		private globalSync: GlobalSyncService,
	) {}

	ngOnInit(): void {
		// Todo:: example to be removed
		this.initializeSwitch();
		this.checkCurrentUserPath();
		const userData = this.currentUserService.getUserData();
		if (userData) {
			this.user = userData.user;
			this.userRole = this.rolesService.getRoleNameByLanguage({ roles: this.user.roles });
			this.setUserFullName();
		}
		this.currentUserService.userData$.subscribe(data => {
			if (data && data.user) {
				const currentUser = data.user;
				this.user = currentUser;
				this.userRole = this.rolesService.getRoleNameByLanguage({
					roles: currentUser.roles,
				});
				if (currentUser.profile_picture) {
					this.userLogo = apiPaths.files.getFile.replace(
						'{file_key}',
						encodeURIComponent(currentUser.profile_picture),
					);
				} else {
					this.userLogo = '';
				}
			}
		});
		this.currentUserService.profilePictureObservable$.subscribe(logo => {
			if (logo && Object.keys(logo).length !== 0) {
				this.userLogo = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(logo));
				this.userLogoLoadingError = false;
			}
		});
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.userSettingsRoute = this.authService.getUserSettingsDefaultRoute();
		this.checkIfCanShowJobseekerViewButton();
		this.router.events.subscribe(() => {
			this.checkCurrentUserPath();
		});
		this.isJobSeekerProfileVisible = isScreenVisible({
			key: SCREEN_KEYS.MY_PROFILE,
			screenVisibility: this.websiteSettings.screen_visibility,
		});
	}

	setUserFullName(): void {
		const { full_name, type, name, delegatee } = this.user || {};
		this.userFullName = delegatee?.full_name ?? (type === USER_TYPES.AGENCY ? name ?? full_name : full_name) ?? '';
	}

	checkCurrentUserPath(): void {
		const tree: UrlTree = this.router.parseUrl(this.router.url);
		const segmentsGroup: UrlSegmentGroup = tree?.root?.children?.[PRIMARY_OUTLET];
		const segments: UrlSegment[] = segmentsGroup?.segments;
		const path = segments?.[0]?.path;
		this.isAdminOnSystem = path === 'admin';
		this.isJobseekerOnSystemOrRegistration = ['job-seeker', 'auth'].includes(path);
		this.isUserOnSettingsPage = path === 'user-settings';
	}

	initializeSwitch(): void {
		const isJobseeker = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;
		this.userSwitch = {
			label: isJobseeker ? 'others.switch_to_admin' : 'others.switch_to_jobseeker',
			key: 'switch_user',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				isSwitch: true,
			},
		};
	}

	checkIfCanShowJobseekerViewButton(): void {
		const currentUserType = this.currentUserService.getUserType();
		this.isJobseekerViewShown = !!(
			this.websiteSettings?.jobseeker_view_enabled &&
			!(
				currentUserType === USER_TYPES.SYSTEM ||
				currentUserType === this.userTypes.AGENCY ||
				(currentUserType === this.userTypes.JOB_SEEKER &&
					!this.currentUserService.getUserData().user.is_user_switched)
			)
		);
	}

	logout(): void {
		this.globalSync.broadcast('auth-change', { redirectTo: '/auth' });
		const user = this.currentUserService.getUserData();
		const uaePassEnabledAndUserHasUaeProfileId = !!(
			this.websiteSettings.uae_pass_settings?.enabled && user.user.uae_pass_profile_id
		);
		const logoutFromSso =
			user.user.login_source === LOGIN_SOURCE.SSO &&
			this.websiteSettings.sso_provider?.required_fields?.logout_from_sso;
		this.socketService.disconnectSocket();
		this.currentUserService.handleUserLoggingOut({
			withNavigationToAuth: !uaePassEnabledAndUserHasUaeProfileId && !logoutFromSso,
			path: this.currentUserService.getUserAuthenticationPage(),
			callback: () => {
				if (uaePassEnabledAndUserHasUaeProfileId) {
					this.authService.uaePassLogout(this.websiteSettings);
				}
				if (logoutFromSso && this.websiteSettings.sso_provider) {
					this.authService.ssoLogout({ ssoProvider: this.websiteSettings.sso_provider });
				}
			},
		});
	}

	switchUser(): void {
		this.authService.toggleUser().subscribe({
			next: () => {
				this.globalSync.broadcast('auth-change', {
					redirectTo: this.currentUserService.getUserDefaultPage(),
					userType: this.currentUserService.getUserType(),
				});
			},
			error: err => console.error('Switch user failed', err),
		});
	}

	dropDownButtonClicked(dropdown: NgbDropdown): void {
		if (document.documentElement.clientWidth > BREAK_POINTS.lg) {
			dropdown.open();
		} else {
			this.showUserDrawer = true;
		}
	}

	redirectUserToDefaultPage(): void {
		this.currentUserService.redirectToDefaultPage();
	}
}
