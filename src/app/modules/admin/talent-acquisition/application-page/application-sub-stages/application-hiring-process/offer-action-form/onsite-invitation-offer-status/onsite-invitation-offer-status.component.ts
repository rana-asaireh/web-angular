import { Component, Input } from '@angular/core';
import { ModalService } from '@shared/components/modal/modal.service';
import { OFFER_INVITATION_STATUS } from '@shared/constants/general';

@Component({
	selector: 'hyr-onsite-invitation-offer-status',
	templateUrl: './onsite-invitation-offer-status.component.html',
	styleUrls: ['./onsite-invitation-offer-status.component.scss'],
})
export class OnsiteInvitationOfferStatusComponent {
	@Input() status!: number;
	@Input() reason = '';

	OFFER_INVITATION_STATUS = OFFER_INVITATION_STATUS;
	offerInvitationStatusesTranslation = {
		[OFFER_INVITATION_STATUS.ACCEPTED]: 'talent_acquisition.invitation_accepted',
		[OFFER_INVITATION_STATUS.PENDING]: 'talent_acquisition.invitation_accepted',
		[OFFER_INVITATION_STATUS.EXPIRED]: 'talent_acquisition.invitation_accepted',
	};
	offerInvitationStatusesClasses = {
		[OFFER_INVITATION_STATUS.ACCEPTED]: 'text-success',
		[OFFER_INVITATION_STATUS.PENDING]: 'text-warning',
		[OFFER_INVITATION_STATUS.EXPIRED]: 'text-danger',
	};

	constructor(private modalService: ModalService) {}

	openReasonMessageModal(): void {
		this.modalService.openReasonMessageModal({ reason: this.reason });
	}
}
