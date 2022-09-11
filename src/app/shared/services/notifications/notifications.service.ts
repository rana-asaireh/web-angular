import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { NotificationDocs, Notification } from '@shared/models/notification.model';
import { Observable, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { CurrentUserService } from '../current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class NotificationsService {
	public notificationsObservable = new Subject<Notification[]>();
	notificationsObservable$ = this.notificationsObservable.asObservable();
	socket?: Socket;

	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {
		this.initializeSocket();
	}

	initializeSocket(): void {
		if (this.currentUserService.isCurrentUserLoggedIn() && (!this.socket || !this.socket.active)) {
			this.socket = io(environment.apiPath.replace('/api', ''), {
				extraHeaders: {
					Authorization: `Bearer ${this.currentUserService.getUserData().token}`,
				},
				auth: {
					token: this.currentUserService.getUserData().token,
				},
			});
			this.socket.on('notification', () => {
				this.loadNotifications();
			});
		}
	}

	loadNotifications(): void {
		this.findAll().subscribe((notifications: NotificationDocs) => {
			this.notificationsObservable.next(notifications.docs || []);
		});
	}

	findAll(): Observable<NotificationDocs> {
		return this.http.get<NotificationDocs>(apiPaths.notifications.getAll);
	}

	markAsSeen(id: string): Observable<void> {
		return this.http.put<void>(apiPaths.notifications.markAsSeen.replace('{id}', id), {});
	}
}
