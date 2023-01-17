import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { Notification } from '@shared/models/notification.model';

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

	constructor(
		private currentUserService: CurrentUserService,
		private leftNavService: LeftNavService,
		private notificationsService: NotificationsService,
	) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.loadNotificationsPermissions();
	}

	loadNotificationsPermissions(): void {
		this.notificationsService.notificationsObservable$.subscribe((notifications: Notification[]) => {
			this.unseenNotificationsCount = notifications.filter(
				(notification: Notification) => !notification.seen,
			).length;
		});
	}

	triggerLeftNavDisplay(): void {
		this.leftNavService.triggerLeftNavDisplay();
	}

	switchLanguage(lang: string): void {
		this.currentUserService.switchLanguage(lang);
	}
}
