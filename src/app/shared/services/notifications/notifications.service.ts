import { HttpClient } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { NotificationsList } from '@shared/models/notification.model';
import { Observable, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { CurrentUserService } from '../current-user/current-user.service';
import { ToastService } from '../toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReloadModalComponent } from '@shared/components/reload-modal/reload-modal.component';

@Injectable({
	providedIn: 'root',
})
export class NotificationsService {
	public notificationsObservable = new Subject<{ notifications: NotificationsList; append: boolean }>();
	notificationsObservable$ = this.notificationsObservable.asObservable();
	socket?: Socket;
	isModalOpened = false;
	translateService: TranslateService | null = null;

	constructor(
		private injector: Injector,
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private router: Router,
		private modalService: NgbModal,
	) {
		setTimeout(() => {
			this.translateService = this.injector.get(TranslateService);
		});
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

			this.socket.on('internals', data => {
				this.handleInternalMessages({ actionName: data.message_content.action });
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

	handleInternalMessages({ actionName }: { actionName: string }): void {
		if (!this.currentUserService.isCurrentUserLoggedIn()) {
			return;
		}
		if (this.translateService) {
			this.toastService.show(this.translateService.instant(`multi_employer.notify_${actionName}`), {
				classname: 'bg-success text-light',
			});
		}

		if (actionName === EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER) {
			this.currentUserService.removeUserData();
			this.router.navigateByUrl('/auth');
			this.socket?.close();
			return;
		}
		this.currentUserService.getCurrentUserDataAPI().subscribe(data => {
			this.currentUserService.setUserData(
				{
					token: data.token,
					user: {
						...this.currentUserService.getUserData().user,
						...data.user,
					},
				},
				true,
			);
		});
		if (!this.isModalOpened) {
			this.modalService.dismissAll();
			const modalReference = this.modalService.open(ReloadModalComponent, {
				centered: true,
				backdrop: 'static',
			});
			modalReference.componentInstance.message = 'others.permissions_change';
		}
	}
}
