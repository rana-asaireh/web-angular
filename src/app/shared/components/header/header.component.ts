import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { NotificationsList } from '@shared/models/notification.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { USER_TYPES } from '@shared/constants/users';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { NavigationEnd, Router } from '@angular/router';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	@Input() showBurgerMenu = false;
	isNavbarCollapsed = true;
	isAuthenticated = false;
	isNotificationPanelShown = false;
	isHelpPanelShown = false;
	unseenNotificationsCount = 0;
	systemExpirationDateMsg = '';
	isShowSystemExpirationDateMsg = false;
	systemRemainingDays = 0;
	isJobseekerViewShown = false;
	isDesignNotificationHidden = false;
	userSwitch!: DynamicInput;
	isDesignButtonShown = false;
	isAuthenticationPage = false;
	isSignupPage = false;

	constructor(
		private currentUserService: CurrentUserService,
		private leftNavService: LeftNavService,
		private notificationsService: NotificationsService,
		private websiteSettingsService: WebsiteSettingsService,
		private authService: AuthService,
		private localStorageService: LocalStorageService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.isDesignNotificationHidden = !!this.localStorageService.getLocalStorageItem('isDesignNotificationHidden');
		this.loadNotificationsPermissions();
		this.getWebsiteSettings();
		this.initializeSwitch();
		this.initializeNavigationListener();
		this.checkIfLoginPageOrSignupPage();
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

	initializeNavigationListener(): void {
		this.router.events.subscribe(event => {
			if (event instanceof NavigationEnd) {
				this.checkIfLoginPageOrSignupPage();
			}
		});
	}

	hideDesignNotification(): void {
		this.isDesignNotificationHidden = true;
		this.localStorageService.setLocalStorageItem('isDesignNotificationHidden', 'true');
	}

	loadNotificationsPermissions(): void {
		this.notificationsService.notificationsObservable$.subscribe((event: { notifications: NotificationsList }) => {
			this.unseenNotificationsCount = event?.notifications?.unseen_notifications;
		});
	}

	triggerLeftNavDisplay(): void {
		this.leftNavService.triggerLeftNavDisplay();
	}

	getWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.systemRemainingDays = websiteSettings.system_remaining_days;
		this.isJobseekerViewShown =
			websiteSettings?.jobseeker_view_enabled &&
			!(
				this.currentUserService?.getUserType() === USER_TYPES.SYSTEM ||
				this.currentUserService?.getUserType() === USER_TYPES.AGENCY ||
				(this.currentUserService?.getUserType() === USER_TYPES.JOB_SEEKER &&
					!this.currentUserService?.getUserData().user.is_user_switched)
			);
		this.isShowSystemExpirationDateMsg =
			websiteSettings.enable_expired_system &&
			websiteSettings.system_remaining_days <= 14 &&
			this.isAuthenticated &&
			this.currentUserService.getUserType() !== USER_TYPES.SYSTEM &&
			this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER;
		this.isDesignButtonShown = websiteSettings.show_switch_design_button;
	}

	switchUser(): void {
		this.authService.toggleUser().subscribe();
	}

	switchToNewDesign(): void {
		window.location.href = `${window.location.origin}/v2${this.currentUserService.getUserDefaultPage()}`;
	}

	checkIfLoginPageOrSignupPage(): void {
		const lastPath = this.router.url?.split('/')?.slice(-1)?.[0];
		this.isAuthenticationPage = lastPath === 'auth' ? true : false;
		this.isSignupPage = lastPath === 'signup' ? true : false;
	}
}
