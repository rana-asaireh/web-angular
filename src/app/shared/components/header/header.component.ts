import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { Notification } from '@shared/models/notification.model';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	@Output() isNotificationPanelShown = new EventEmitter<boolean>();
	isAuthenticated = false;
	unseenNotificationsCount = 0;
	NotificationShown = false;

	constructor(private currentUserService: CurrentUserService, private notificationsService: NotificationsService) {}

	ngOnInit(): void {
		this.isAuthenticated = this.currentUserService.isCurrentUserLoggedIn();
		this.loadNotificationsPermissions();
	}

	NotificationPanelShown(value: boolean) {
		this.NotificationShown = value;
		this.isNotificationPanelShown.emit(value);
	}
	loadNotificationsPermissions(): void {
		this.notificationsService.notificationsObservable$.subscribe((notifications: Notification[]) => {
			this.unseenNotificationsCount = notifications.filter(
				(notification: Notification) => !notification.seen,
			).length;
		});
	}
}
