import { Component, Input, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { Router } from '@angular/router';
import { NotificationsList } from '@shared/models/notification.model';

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

	helpPanelShown(value: boolean): void {
		this.isHelpPanelShown = value;
	}

	loadNotificationsPermissions(): void {
		this.notificationsService.notificationsObservable$.subscribe((event: { notifications: NotificationsList }) => {
			this.unseenNotificationsCount = event?.notifications?.unseen_notifications;
		});
	}
}
