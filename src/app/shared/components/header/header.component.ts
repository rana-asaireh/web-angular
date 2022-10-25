import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { Notification } from '@shared/models/notification.model';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	@Input() isFlat = false;
	isAuthenticated = false;
	isNotificationPanelShown = false;
	unseenNotificationsCount = 0;

	constructor(
		private currentUserService: CurrentUserService,
		private notificationsService: NotificationsService,
		public router: Router,
	) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.router.events.subscribe(() => {
			this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		});
		this.loadNotificationsPermissions();
	}

	notificationPanelShown(value: boolean): void {
		this.isNotificationPanelShown = value;
	}

	loadNotificationsPermissions(): void {
		this.notificationsService.notificationsObservable$.subscribe((notifications: Notification[]) => {
			this.unseenNotificationsCount = notifications.filter(
				(notification: Notification) => !notification.seen,
			).length;
		});
	}
}
