import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { Router } from '@angular/router';
import { NotificationsList } from '@shared/models/notification.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { USER_TYPES } from '@shared/constants/users';
import { MainNavMenuService } from '../hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { getCurrentUrl } from '@shared/utilities/url';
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
	systemExpirationDateMsg = '';
	isShowSystemExpirationDateMsg = false;
	systemRemainingDays = 0;
	currentUrl!: string;
	constructor(
		private currentUserService: CurrentUserService,
		private notificationsService: NotificationsService,
		public router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private mainNavService: MainNavMenuService,
	) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.router.events.subscribe(() => {
			this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		});
		this.loadNotificationsPermissions();
		this.getWebsiteSettings();
		this.currentUrl = getCurrentUrl(this.router);
	}

	notificationPanelShown(value: boolean): void {
		this.isNotificationPanelShown = value;
	}

	helpPanelShown(value: boolean): void {
		this.isHelpPanelShown = value;
	}

	loadNotificationsPermissions(): void {
		this.notificationsService.notificationsObservable$.subscribe((event: { notifications: NotificationsList }) => {
			this.unseenNotificationsCount = event?.notifications?.unseen_notifications;
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(settings => {
			this.systemRemainingDays = settings.system_remaining_days;
			this.isShowSystemExpirationDateMsg =
				settings.enable_expired_system &&
				settings.system_remaining_days <= 14 &&
				this.isAuthenticated &&
				this.currentUserService.getUserType() !== USER_TYPES.SYSTEM &&
				this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER;
		});
	}

	triggerMainSideBar(): void {
		this.mainNavService.triggerMainSideBarDisplay();
	}
}
