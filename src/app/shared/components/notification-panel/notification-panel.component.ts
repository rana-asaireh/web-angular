import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Notification, NotificationsList } from '@shared/models/notification.model';
import { NotificationsService } from '@shared/services/notifications/notifications.service';
import { ModalComponent } from '../modal/modal.component';
@Component({
	selector: 'hyr-notification-panel',
	templateUrl: './notification-panel.component.html',
	styleUrls: ['./notification-panel.component.scss'],
})
export class NotificationPanelComponent implements OnInit {
	@Input() isNotificationPanelShown = false;
	@Input() unseenNotificationsCount!: number;
	@Output() showNotificationPanelClicked = new EventEmitter();
	notifications!: NotificationsList;

	constructor(private notificationsService: NotificationsService, private modalService: NgbModal) {}

	ngOnInit(): void {
		this.loadNotifications();
		this.notificationsService.notificationsObservable$.subscribe(
			(event: { notifications: NotificationsList; append: boolean }) => {
				if (event.append) {
					// Loading next page, Append result to the current docs
					event.notifications.docs = [...this.notifications.docs, ...event.notifications.docs];
				}
				this.notifications = event.notifications;
			},
		);
	}

	loadNotifications(): void {
		this.notificationsService.loadNotifications();
	}

	loadNextPage(): void {
		if (this.notifications.hasNextPage) {
			this.notificationsService.loadNotifications((this.notifications.page || 1) + 1);
		}
	}

	showNotification(notification: Notification): void {
		const modalInstance = this.modalService.open(ModalComponent, { size: 'lg' });
		modalInstance.componentInstance.header = notification.notification_title;
		modalInstance.componentInstance.body = notification.notification_content;
		modalInstance.componentInstance.showCancelButton = false;
		this.showNotificationPanelClicked.emit();
		if (!notification.seen) {
			this.notificationsService.markAsSeen(notification._id).subscribe(() => {
				notification.seen = true;
				this.notifications.unseen_notifications--;
				this.notificationsService.notificationsObservable.next({
					notifications: this.notifications,
					append: false,
				});
			});
		}
	}
	clickedOutside($event: MouseEvent): void {
		if (($event.target as HTMLElement)?.classList.contains('notification-panel-container')) {
			this.showNotificationPanelClicked.emit();
		}
	}

	onNotificationsScroll($event: { target: EventTarget | null }): void {
		if ($event?.target) {
			const notificationPanelDiv = $event.target as HTMLDivElement;
			if (
				Math.ceil(notificationPanelDiv.offsetHeight + notificationPanelDiv.scrollTop) >=
				notificationPanelDiv.scrollHeight
			) {
				this.loadNextPage();
			}
		}
	}

	onMarkAllRead(): void {
		this.notificationsService.markAllAsSeen().subscribe(() => {
			this.loadNotifications();
		});
	}
}
