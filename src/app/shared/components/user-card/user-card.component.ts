import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { User } from '@shared/models/user.model';
import { properCase, removeNonWord } from '../../utilities/string';
import { Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { DEFAULT_USER_LOGO_CLASS, USER_TYPES } from '@shared/constants/users';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';

@Component({
	selector: 'hyr-user-card',
	templateUrl: './user-card.component.html',
	styleUrls: ['./user-card.component.scss'],
})
export class UserCardComponent implements OnInit {
	user: User | null = null;
	userRole = '';
	userLogo = '';
	isMenuActive = false;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;
	userLogoLoadingError = false;
	userTypes = USER_TYPES;
	imageLoaded = false;
	location = location;
	websiteSettings!: WebsiteSettings;
	isJobseekerViewShown = false;
	USER_TYPES = USER_TYPES;

	constructor(
		public currentUserService: CurrentUserService,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private notificationsService: NotificationsService,
	) {}

	ngOnInit(): void {
		// Todo:: example to be removed
		const userData = this.currentUserService.getUserData();
		if (userData) {
			this.user = userData.user;
			this.userRole = (this.user.roles && this.user.roles.length && this.user.roles[0].name) || '';
		}
		this.currentUserService.userData$.subscribe(data => {
			if (data && data.user) {
				const currentUser = data.user;
				this.user = currentUser;
				this.userRole =
					(currentUser.roles &&
						currentUser.roles.length &&
						currentUser.roles.map((role: any) => removeNonWord(properCase(role.name), ' ')).join(', ')) ||
					'';
				this.userLogo = apiPaths.files.getFile.replace(
					'{file_key}',
					encodeURIComponent(currentUser.profile_picture),
				);
			}
		});

		this.currentUserService.profilePictureObservable$.subscribe(logo => {
			if (logo) {
				this.userLogo = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(logo));
				this.userLogoLoadingError = false;
			}
		});
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
			this.checkIfCanShowJobseekerViewButton();
		});
	}

	checkIfCanShowJobseekerViewButton(): void {
		const currentUserType = this.currentUserService.getUserType();
		this.isJobseekerViewShown = !!(
			this.websiteSettings?.enable_jobseeker_view &&
			!(
				currentUserType === this.userTypes.AGENCY ||
				(currentUserType === this.userTypes.JOB_SEEKER &&
					!this.currentUserService.getUserData().user.is_user_switched)
			)
		);
	}

	logout(): void {
		const user = this.currentUserService.getUserData();
		this.currentUserService.removeUserData();
		if (this.websiteSettings.uae_pass_settings?.enabled && user.user.uae_pass_profile_id) {
			this.authService.uaePassLogout(this.websiteSettings);
		} else {
			this.router.navigateByUrl('/auth');
		}
	}

	switchUser(): void {
		this.authService.switchUser().subscribe(user => {
			this.currentUserService.setUserData(user.userData, true);
			this.currentUserService?.setToken(user.token);
			this.notificationsService.disconnectSocket();
			this.authService.onLoginPassed();
		});
	}
}
