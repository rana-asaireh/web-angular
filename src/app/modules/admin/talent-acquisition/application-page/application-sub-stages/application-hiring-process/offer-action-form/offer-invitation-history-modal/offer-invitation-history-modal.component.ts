import { Component, Input } from '@angular/core';
import { ModalService } from '@shared/components/modal/modal.service';
import { OFFER_INVITATION_STATUS } from '@shared/constants/general';
import { OnsiteInvitationModel } from '@shared/models/hiring-offer.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-offer-invitation-history-modal',
	templateUrl: './offer-invitation-history-modal.component.html',
	styleUrls: ['./offer-invitation-history-modal.component.scss'],
})
export class OfferInvitationHistoryModalComponent {
	@Input() onsiteInvitations: OnsiteInvitationModel[] = [];
	modalSchema: ModalWrapper = { title: 'talent_acquisition.offer_invitation_history', isSubmitButtonShown: false };
	OFFER_INVITATION_STATUS = OFFER_INVITATION_STATUS;

	constructor(private modalService: ModalService) {}

	openReasonMessageModal(reason: string | undefined): void {
		this.modalService.openReasonMessageModal({ reason: reason || '' });
	}
}
