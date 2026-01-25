import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';

@Injectable({
	providedIn: 'root',
})
export class OfferReasonModalService {
	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	openReasonModal({
		reason,
		isApproved,
		stageName,
	}: {
		reason: string;
		isApproved: boolean;
		stageName: string;
	}): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.isSubmitButtonShown = false;

		let body = '';
		if (isApproved) {
			body = this.translateService.instant(
				reason
					? 'talent_acquisition.stage_name_has_been_accepted_reason_v2'
					: 'talent_acquisition.approver_offer_accepted',
				{ stageName, reason },
			);
		} else {
			body = this.translateService.instant('talent_acquisition.stage_name_has_been_rejected_reason_v2', {
				stageName,
				reason,
			});
		}
		modalReference.componentInstance.body = body;
	}
}
