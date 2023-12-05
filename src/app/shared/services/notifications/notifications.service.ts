import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { NotificationsList } from '@shared/models/notification.model';
import { Observable, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { CurrentUserService } from '../current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class NotificationsService {
	public notificationsObservable = new Subject<{ notifications: NotificationsList; append: boolean }>();
	notificationsObservable$ = this.notificationsObservable.asObservable();
	socket?: Socket;

	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {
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
				this.loadNotifications();
			});
		}
	}

	loadNotifications(page: number = 1): void {
		this.findAll({ page, limit: 20 }).subscribe((notifications: NotificationsList) => {
			this.notificationsObservable.next({ notifications, append: page !== 1 });
		});
	}

	findAll(params: { page: number; limit: number }): Observable<NotificationsList> {
		return this.http.get<NotificationsList>(apiPaths.notifications.getAll, { params });
	}

	markAsSeen(id: string): Observable<void> {
		return this.http.put<void>(apiPaths.notifications.markAsSeen.replace('{id}', id), {});
	}

	markAllAsSeen(): Observable<void> {
		return this.http.put<void>(apiPaths.notifications.markAllAsSeen, {});
	}

	disconnectSocket(): void {
		this.socket?.disconnect();
	}
}
