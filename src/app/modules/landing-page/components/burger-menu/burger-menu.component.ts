import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { LANGUAGE } from '@shared/constants/website-settings';
import { BurgerMenuModel } from '@shared/models/burger-menu.model';
import { User } from '@shared/models/user.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SocketService } from '@shared/services/socket/socket.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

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

	constructor(
		public currentUserService: CurrentUserService,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private socketService: SocketService,
	) {}

	ngOnInit(): void {
		this.generateMenuLinksObject();
		this.userInit();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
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
		const userAuthenticationPath = this.currentUserService.getUserAuthenticationPage();
		this.currentUserService.removeUserData();
		this.socketService?.disconnectSocket();
		this.websiteSettingsService.loadWebsiteSettings().subscribe(() => {
			this.router.navigateByUrl(userAuthenticationPath);
		});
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
}
