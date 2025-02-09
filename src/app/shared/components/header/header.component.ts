import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { NavigationEnd, Router } from '@angular/router';
import { NotificationsList } from '@shared/models/notification.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { USER_TYPES } from '@shared/constants/users';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { MainNavMenuService } from '../hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { User } from '@shared/models/user.model';
import { ReleaseBannerService } from '@modules/v2/services/release-banner.service';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	@Input() isFlat = false;
	isAuthenticated = false;
	isNotificationPanelShown = false;
	isHelpPanelShown = false;
	unseenNotificationsCount = 0;
	isShowSystemExpirationDateMsg = false;
	systemRemainingDays = 0;
	isJobseekerViewShown = false;
	isDesignNotificationHidden = false;
	userSwitch!: DynamicInput;
	isAuthenticationPage = false;
	isSignupPage = false;
	onBehalfUser?: User;
	isDelegationFeatureEnabled = false;
	currentLanguage = '';

	constructor(
		private currentUserService: CurrentUserService,
		private notificationsService: NotificationsService,
		public router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private localStorageService: LocalStorageService,
		public mainNavService: MainNavMenuService,
		public releaseBannerService: ReleaseBannerService,
	) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toLocaleUpperCase();
		this.isDesignNotificationHidden = !!this.localStorageService.getLocalStorageItem('isDesignNotificationHidden');
		this.router.events.subscribe(() => {
			this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		});
		this.loadNotificationsPermissions();
		this.getWebsiteSettings();
		this.initializeSwitch();
		this.initializeNavigationListener();
		this.checkIfLoginPageOrSignupPage(this.router.url);
		if (this.isAuthenticated) {
			this.getOnBehalfUser();
		}
	}

	getOnBehalfUser(): void {
		this.onBehalfUser = this.currentUserService.getUserData()?.user?.on_behalf;
	}

	notificationPanelShown(value: boolean): void {
		this.isNotificationPanelShown = value;
	}

	helpPanelShown(value: boolean): void {
		this.isHelpPanelShown = value;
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
				this.checkIfLoginPageOrSignupPage(event.url);
			}
		});
	}

	loadNotificationsPermissions(): void {
		this.notificationsService.notificationsObservable$.subscribe((event: { notifications: NotificationsList }) => {
			this.unseenNotificationsCount = event?.notifications?.unseen_notifications;
		});
	}

	getWebsiteSettings(): void {
		const settings = this.websiteSettingsService.getWebsiteSettings();
		this.systemRemainingDays = settings.system_remaining_days;
		this.isJobseekerViewShown =
			settings?.jobseeker_view_enabled &&
			!(
				this.currentUserService?.getUserType() === USER_TYPES.SYSTEM ||
				this.currentUserService?.getUserType() === USER_TYPES.AGENCY ||
				(this.currentUserService?.getUserType() === USER_TYPES.JOB_SEEKER &&
					!this.currentUserService?.getUserData().user.is_user_switched)
			);
		this.isShowSystemExpirationDateMsg =
			settings.enable_expired_system &&
			settings.system_remaining_days <= 14 &&
			this.isAuthenticated &&
			this.currentUserService.getUserType() !== USER_TYPES.SYSTEM &&
			this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER;
		this.isDelegationFeatureEnabled = settings.delegation_feature;
	}

	triggerMainSideBar(): void {
		this.mainNavService.triggerMainSideBarDisplay();
	}

	checkIfLoginPageOrSignupPage(url: string): void {
		const lastPath = url?.split('?')[0].split('/').pop();
		this.isAuthenticationPage = lastPath === 'auth' ? true : false;
		this.isSignupPage = lastPath === 'signup' ? true : false;
	}
}
