import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CurrentUserService } from '../../services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { Notification } from '@shared/models/notification.model';

@Component({
	selector: 'hyr-header',
	templateUrl: './header.component.html',
	styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
	@Input() showBurgerMenu = false;
	@Output() showNotificationPanelClicked = new EventEmitter();
	isNavbarCollapsed = true;
	isAuthenticated = false;
	canSeeNotifications = false;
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
		this.canSeeNotifications =
			this.isAuthenticated && this.currentUserService.getUserData().user.type !== USER_TYPES.JOB_SEEKER;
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
