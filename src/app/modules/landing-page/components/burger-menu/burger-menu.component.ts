import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';
import { USER_TYPES } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
import { BurgerMenuModel } from '@shared/models/burger-menu.model';
import { User } from '@shared/models/user.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { GlobalSyncService } from '@shared/services/global-sync.service';
import { SocketService } from '@shared/services/socket/socket.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isScreenVisible } from '@shared/utilities/screen-visibility.util';
import { AuthService } from 'src/app/modules/auth/auth.service';

@Component({
	selector: 'hyr-burger-menu',
	templateUrl: './burger-menu.component.html',
	styleUrls: ['./burger-menu.component.scss'],
})
export class BurgerMenuComponent implements OnInit {
	@Input() menuData = '';
	public isCollapsed = true;
	linksData!: BurgerMenuModel[];
	userTypes = USER_TYPES;
	userLogoLoadingError = false;
	userLogo = '';
	user: User | null = null;
	userRole = '';
	websiteSettings!: WebsiteSettings;
	isUserLoggedIn = false;
	isJobseeker = false;
	isJobseekerCompletedProfile = false;
	isJobseekerProfileVisible = false;
	userSettingsRoute = '';

	constructor(
		public currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private socketService: SocketService,
		private globalSync: GlobalSyncService,
		private authService: AuthService,
	) {}

	ngOnInit(): void {
		this.generateMenuLinksObject();
		this.userInit();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.userSettingsRoute = this.authService.getUserSettingsDefaultRoute();
		this.isJobseekerProfileVisible = isScreenVisible({
			key: SCREEN_KEYS.MY_PROFILE,
			screenVisibility: this.websiteSettings.screen_visibility,
		});
	}

	/*
	 * @params: json as string
	 * @output: parsed json
	 * convert string as json into parsed json
	 * */
	generateMenuLinksObject(): void {
		if (this.menuData && typeof this.menuData === 'string') {
			this.linksData = JSON.parse(String(this.menuData.split('\\n').join('').split("'").join('')));
		}
	}

	getNotSelectedLanguage(): string {
		// TODO: change this to support more than 2 languages
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			return LANGUAGE.EN;
		}
		return LANGUAGE.AR;
	}

	logout(): void {
		this.socketService?.disconnectSocket();
		this.currentUserService.handleUserLoggingOut({ path: this.currentUserService.getUserAuthenticationPage() });
		this.globalSync.broadcast('auth-change', { redirectTo: '/auth' });
	}

	userInit(): void {
		const userData = this.currentUserService.getUserData();
		this.isUserLoggedIn = this.currentUserService.isCurrentUserLoggedIn();
		this.isJobseeker = this.currentUserService?.getUserType() === USER_TYPES.JOB_SEEKER;
		this.isJobseekerCompletedProfile = this.currentUserService.isProfileCompleted();
		if (userData) {
			this.user = userData?.user;
			this.userRole = (this.user?.roles && this.user?.roles?.length && this.user?.roles?.[0]?.name) || '';
		}
		this.currentUserService.userData$.subscribe(data => {
			const currentUser = data?.user;
			if (data && data?.user) {
				this.userLogo = apiPaths.files.getFile.replace(
					'{file_key}',
					encodeURIComponent(currentUser?.profile_picture),
				);
			}
		});

		this.currentUserService.profilePictureObservable$.subscribe(logo => {
			if (logo) {
				this.userLogo = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(logo));
				this.userLogoLoadingError = false;
			}
		});
	}

	redirectToDefaultPage(): void {
		this.currentUserService.redirectToDefaultPage();
	}
}
