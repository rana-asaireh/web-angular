import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { User } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class JobSeekerSettingsService {
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	/**
	 * Submit a request to change the password
	 * @return Observable
	 */
	changePassword(changePasswordData: any): Observable<any> {
		return this.http.put(apiPaths.auth.changePassword, changePasswordData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
	withdrawConsent(body: { undo: boolean }): Observable<User> {
		return this.http.put<User>(apiPaths.auth.withdrawConsent, body).pipe(
			map((data: User) => {
				const userData = this.currentUserService.getUserData();
				userData.user.consent_withdrawal_date = data.consent_withdrawal_date;
				this.currentUserService.setUserData(userData, true);
				return data;
			}),
		);
	}

	deleteAccount(): Observable<{}> {
		return this.http.delete(apiPaths.auth.deleteAccount);
	}

	openSubmitModal(data: { header: string; body: string; hint?: string }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant(data.header);
		modalReference.componentInstance.body = this.translateService.instant(data.body);
		if (data.hint) {
			modalReference.componentInstance.hint = this.translateService.instant(data.hint);
		}
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.submitLabel = 'others.yes';
		modalReference.componentInstance.closeLabel = 'others.no';
		return modalReference;
	}
}
