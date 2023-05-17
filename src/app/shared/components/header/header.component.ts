import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { NotificationsList } from '@shared/models/notification.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { USER_TYPES } from '@shared/constants/users';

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

	constructor(
		private currentUserService: CurrentUserService,
		private leftNavService: LeftNavService,
		private notificationsService: NotificationsService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.loadNotificationsPermissions();
		this.getWebsiteSettings();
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
}
