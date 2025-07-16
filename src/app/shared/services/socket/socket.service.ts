import { Injectable } from '@angular/core';
import { CurrentUserService } from '../current-user/current-user.service';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { NotificationsService } from '../notifications/notifications.service';
import { BulkFeedbackService } from '../bullk-feedback/bulk-feedback.service';
import {
	QueueCvPopulatingMessageContent,
	QueueSocketCvPopulatingResponse,
	SocketData,
} from '@shared/models/socket.model';
import { SOCKET_CHANNELS } from '@shared/constants/socket';
import { AiCvParsingService } from '@v2/ai-cv-parsing/ai-cv-parsing-service.service';
import { QUEUE_JOB_ACTION_TYPE } from '@shared/constants/general';
import { MaintenanceBannerService } from '@modules/v2/alerts/services/maintenance-banner.service';
import { SocketEventsService } from '../socket-events/socket-events.service';
import { GeneralSocketEventsHandlerService } from './general-socket-events.service';

@Injectable({
	providedIn: 'root',
})
export class SocketService {
	socket?: Socket;

	constructor(
		private currentUserService: CurrentUserService,
		private notificationService: NotificationsService,
		private bulkFeedbackService: BulkFeedbackService,
		private aiCvParsingService: AiCvParsingService,
		private maintenanceBannerService: MaintenanceBannerService,
		private socketEventsService: SocketEventsService,
		private generalSocketEventsHandlerService: GeneralSocketEventsHandlerService,
	) {
		this.initializeSocket();
	}

	takeActionsDependingOnQueueActionType = {
		[QUEUE_JOB_ACTION_TYPE.CV_POPULATING]: ({
			message_content,
		}: {
			message_content: QueueCvPopulatingMessageContent;
		}) =>
			this.aiCvParsingService.setPopulatingCVMessageContentQueue({
				populatingCVMessageContent: message_content,
			}),
	};

	createSocketInstance({ auth }: { auth: { [key: string]: string } }): Socket {
		return io(environment.apiPath.replace(/\/api$/, ''), {
			auth,
			transports: ['websocket'],
		});
	}

	initializeSocket(): void {
		if (this.currentUserService.isCurrentUserLoggedIn() && (!this.socket || !this.socket.active)) {
			this.socket = this.createSocketInstance({
				auth: {
					token: `Bearer ${this.currentUserService.getUserData().token}`,
				},
			});
			this.socket.on(SOCKET_CHANNELS.NOTIFICATION, () => {
				this.notificationService.loadNotifications();
			});
			this.socket.on(SOCKET_CHANNELS.INTERNALS, (socketData: SocketData) => {
				this.bulkFeedbackService.updateJobDetails(socketData.message_content.job_post_id);
			});
			this.socket.on(SOCKET_CHANNELS.MAINTENANCE, ({ message_content }: SocketData) => {
				this.maintenanceBannerService.setMaintenanceDetails({ message: message_content?.message });
			});
			this.socket.on(
				SOCKET_CHANNELS.QUEUE,
				({ message_content, message_title }: QueueSocketCvPopulatingResponse) => {
					this.takeActionsDependingOnQueueActionType[message_title]?.({ message_content });
				},
			);
			this.socket.on(
				SOCKET_CHANNELS.BANNED_CANDIDATE,
				(data: { application_ids?: string[]; jobpost_ids?: string[] }) => {
					this.socketEventsService.emit(SOCKET_CHANNELS.BANNED_CANDIDATE, data);
				},
			);

			this.socket.on(SOCKET_CHANNELS.ADMIN_UPDATED, ({ message_content }: SocketData) => {
				this.generalSocketEventsHandlerService.handleAdminUpdated({ user: message_content?.user });
			});
		}
	}

	disconnectSocket(): void {
		this.socket?.disconnect();
	}
}
