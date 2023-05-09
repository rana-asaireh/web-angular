import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { NotificationsList } from '@shared/models/notification.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { TranslateService } from '@ngx-translate/core';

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

	constructor(
		private currentUserService: CurrentUserService,
		private leftNavService: LeftNavService,
		private notificationsService: NotificationsService,
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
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
			this.systemExpirationDateMsg = this.translateService.instant('others.system_expiration_date_msg', {
				days: settings.system_remaining_days || 5,
			});
			settings.system_remaining_days = 5;
			this.isShowSystemExpirationDateMsg =
				settings.enable_expired_system &&
				settings.system_remaining_days <= 14 &&
				this.isAuthenticated &&
				(this.currentUserService.isSuperAdmin() ||
					this.currentUserService.isInterviewer() ||
					this.currentUserService.isHiringManager() ||
					this.currentUserService.isOnBoarding() ||
					this.currentUserService.isRecruiter());
		});
	}
}
