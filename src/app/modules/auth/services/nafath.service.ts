import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { Socket } from 'socket.io-client';
import { SocketService } from '@shared/services/socket/socket.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Injectable({
	providedIn: 'root',
})
export class NafathService {
	socket?: Socket;

	constructor(
		private http: HttpClient,
		private socketService: SocketService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	nafathLogin({ id }: { id: string }): Observable<{ transId: string; random: string }> {
		return this.http.post<{ transId: string; random: string }>(apiPaths.integrations.nafath.loginRequest, { id });
	}

	createUser(data: { id: string; transId: string; email: string; random: string }): Observable<void> {
		return this.http.post<void>(apiPaths.integrations.nafath.createUser, data);
	}

	initSocket({ transId }: { transId: string }): Socket {
		this.socket = this.socketService.createSocketInstance({
			auth: {
				nafathTransId: transId,
			},
		});
		return this.socket;
	}

	openEmailDialog({ id, transId, random }: { id: string; transId: string; random: string }): Observable<void> {
		return new Observable(subscribe => {
			const modalRef = this.modalService.open(ModalComponent);
			modalRef.componentInstance.type = MODAL_TYPES.FORM;
			modalRef.componentInstance.header = 'login.nafath_login';
			modalRef.componentInstance.body = 'login.new_user_email_needed';
			modalRef.componentInstance.inputs = [
				{
					key: 'email',
					label: 'login.email',
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					validations: {
						exists: true,
						isEmail: true,
					},
				},
			] as DynamicInput[];
			modalRef.result
				.then(({ email }: { email: string }) => {
					this.createUser({
						id,
						transId,
						email,
						random,
					}).subscribe(
						() => {
							this.toastService.showToastMessage({
								message: this.translateService.instant('login.new_user_created_please_confirm'),
							});
							subscribe.next();
						},
						() => {
							subscribe.error();
						},
					);
				})
				.catch(() => {
					subscribe.error();
				});
		});
	}

	closeSocket(): void {
		if (this.socket) {
			this.socket.disconnect();
			this.socket = undefined;
		}
	}
}
