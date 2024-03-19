import { Injectable } from '@angular/core';
import { CurrentUserService } from '../current-user/current-user.service';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { NotificationsService } from '../notifications/notifications.service';
import { BulkFeedbackService } from '../bullk-feedback/bulk-feedback.service';
import { SocketData } from '@shared/models/socket.model';
import { SOCKET_CHANNELS } from '@shared/constants/socket';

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
			this.socket = io(environment.apiPath.replace(/\/api$/, ''), {
				auth: {
					token: `Bearer ${this.currentUserService.getUserData().token}`,
				},
				transports: ['websocket'],
			});
			this.socket.on(SOCKET_CHANNELS.NOTIFICATION, () => {
				this.notificationService.loadNotifications();
			});
			this.socket.on(SOCKET_CHANNELS.INTERNALS, (socketData: SocketData) => {
				this.bulkFeedbackService.updateJobDetails(socketData.message_content.job_post_id);
			});
		}
	}

	disconnectSocket(): void {
		this.socket?.disconnect();
	}
}
