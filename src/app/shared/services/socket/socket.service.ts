import { Injectable } from '@angular/core';
import { CurrentUserService } from '../current-user/current-user.service';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { NotificationsService } from '../notifications/notifications.service';
import { BulkFeedbackService } from '../bullk-feedback/bulk-feedback.service';

@Injectable({
	providedIn: 'root',
})
export class SocketService {
	socket?: Socket;

	constructor(
		private currentUserService: CurrentUserService,
		private notificationService: NotificationsService,
		private bulkFeedbackService: BulkFeedbackService,
	) {
		this.initializeSocket();
	}

	initializeSocket(): void {
		if (this.currentUserService.isCurrentUserLoggedIn() && (!this.socket || !this.socket.active)) {
			this.socket = io(environment.apiPath.replace('/api', ''), {
				auth: {
					token: `Bearer ${this.currentUserService.getUserData().token}`,
				},
				transports: ['websocket'],
			});
			this.socket.on('notification', () => {
				this.notificationService.loadNotifications();
			});
			this.socket.on('internals', () => {
				console.log('internals');
				this.bulkFeedbackService.updateJobDetails(true);
			});
		}
	}

	disconnectSocket(): void {
		this.socket?.disconnect();
	}
}
