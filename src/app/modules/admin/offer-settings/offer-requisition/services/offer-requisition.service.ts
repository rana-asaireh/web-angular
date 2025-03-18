import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ApplicationDetailService } from '@modules/admin/talent-acquisition/application-page/application-detail.service';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { SelectedDates } from '@shared/models/dynamic-input.model';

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
		allowedJoiningDays,
		selectedJoiningDates,
	}: {
		offerId: string;
		queryParams: string;
		isApproveReasonRequired: boolean;
		stageName: string;
		actionToken?: string;
		allowedJoiningDays?: number[];
		selectedJoiningDates?: SelectedDates[];
	}): Observable<NgbModalRef> {
		return new Observable(observer => {
			this.applicationDetailService.requiredApproveOfferFields({ offerId, query: queryParams }).subscribe(
				({ signature, initial_signature, joining_date }) => {
					const modal: NgbModalRef = this.modalService.open(AcceptOfferModalComponent);
					const componentInstance = modal.componentInstance;

					componentInstance.isSignatureRequired = signature;
					componentInstance.isInitialSignatureRequired = initial_signature;
					componentInstance.isJoiningDateRequired = joining_date;
					componentInstance.isApproveReasonRequired = isApproveReasonRequired;
					componentInstance.publicActionId = actionToken;
					componentInstance.stageName = stageName;
					componentInstance.config.labels.confirmButtonLabel = this.translateService.instant(
						'job_seeker.accept',
					);

					if (joining_date) {
						if (!!selectedJoiningDates?.length) {
							componentInstance.selectedJoiningDates = selectedJoiningDates;
						} else {
							componentInstance.allowedJoiningDates = allowedJoiningDays;
						}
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
