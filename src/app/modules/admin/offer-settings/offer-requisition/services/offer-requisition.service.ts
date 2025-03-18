import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ApplicationDetailService } from '@modules/admin/talent-acquisition/application-page/application-detail.service';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class OfferRequisitionService {
	constructor(
		private http: HttpClient,
		private modalService: NgbModal,
		private applicationDetailService: ApplicationDetailService,
		private translateService: TranslateService,
	) {}

	get(): Observable<any> {
		return this.http.get(`${apiPaths.admin.offerSettings.offerRequisition}`);
	}

	update(payload = {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.offerSettings.offerRequisition}`, payload);
	}

	openAcceptOfferModal({
		offerId,
		queryParams,
		isApproveReasonRequired,
		stageName,
		actionToken,
	}: {
		offerId: string;
		queryParams: string;
		isApproveReasonRequired: boolean;
		stageName: string;
		actionToken?: string;
	}): Observable<NgbModalRef> {
		return new Observable(observer => {
			this.applicationDetailService.requiredApproveOfferFields({ offerId, query: queryParams }).subscribe(
				data => {
					const modal: NgbModalRef = this.modalService.open(AcceptOfferModalComponent, { centered: true });
					const componentInstance = modal.componentInstance;

					componentInstance.isSignatureRequired = data.signature;
					componentInstance.isInitialSignatureRequired = data.initial_signature;
					componentInstance.isJoiningDateRequired = data.joining_date;
					componentInstance.isApproveReasonRequired = isApproveReasonRequired;
					componentInstance.publicActionId = actionToken;
					componentInstance.stageName = stageName;
					componentInstance.config.labels.confirmButtonLabel = this.translateService.instant(
						'job_seeker.accept',
					);

					if (data.joining_date) {
						const { selected_joining_dates = [], allowed_joining_days = [] } = data;
						const isFullCalendar = !!selected_joining_dates.length;
						componentInstance.isFullCalender = isFullCalendar;
						componentInstance.allowedJoiningDates = isFullCalendar
							? selected_joining_dates
							: allowed_joining_days;
					}

					observer.next(modal);
					observer.complete();
				},
				error => {
					observer.error(error);
				},
			);
		});
	}
}
