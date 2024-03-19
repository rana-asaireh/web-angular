import { HttpClient } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { NotificationsList } from '@shared/models/notification.model';
import { Observable, Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class NotificationsService {
	public notificationsObservable = new Subject<{ notifications: NotificationsList; append: boolean }>();
	notificationsObservable$ = this.notificationsObservable.asObservable();
	isModalOpened = false;
	translateService: TranslateService | null = null;

	constructor(private injector: Injector, private http: HttpClient) {
		setTimeout(() => {
			this.translateService = this.injector.get(TranslateService);
		});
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

	// handleInternalMessages({ actionName }: { actionName: string }): void {
	// 	if (!this.currentUserService.isCurrentUserLoggedIn()) {
	// 		return;
	// 	}
	// 	if (this.translateService) {
	// 		this.toastService.show(this.translateService.instant(`multi_employer.notify_${actionName}`), {
	// 			classname: 'bg-success text-light',
	// 		});
	// 	}

	// 	if (actionName === EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER) {
	// 		this.currentUserService.removeUserData();
	// 		this.router.navigateByUrl('/auth');
	// 		this.socket?.close();
	// 		return;
	// 	}
	// 	this.currentUserService.getCurrentUserDataAPI().subscribe(data => {
	// 		this.currentUserService.setUserData(
	// 			{
	// 				token: data.token,
	// 				user: {
	// 					...this.currentUserService.getUserData().user,
	// 					...data.user,
	// 				},
	// 			},
	// 			true,
	// 		);
	// 	});
	// 	if (!this.isModalOpened) {
	// 		this.modalService.dismissAll();
	// 		const modalReference = this.modalService.open(ReloadModalComponent, {
	// 			centered: true,
	// 			backdrop: 'static',
	// 		});
	// 		modalReference.componentInstance.message = 'others.permissions_change';
	// 	}
	// }
}
