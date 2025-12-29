import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { OFFER_INVITATION_STATUS } from '@shared/constants/general';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { OnsiteInvitationModalService } from '@shared/services/onsite-invitation-modal.service';

@Component({
	selector: 'hyr-shared-approve-onsite-invitation-offer',
	templateUrl: './shared-approve-onsite-invitation-offer.component.html',
	styleUrls: ['./shared-approve-onsite-invitation-offer.component.scss'],
})
export class SharedApproveOnsiteInvitationOfferComponent implements OnChanges {
	@Input() offer!: HireOfferModel;
	@Output() InvitationAction = new EventEmitter();
	OFFER_INVITATION_STATUS = OFFER_INVITATION_STATUS;
	isLoading = false;

	constructor(private onsiteInvitationModalService: OnsiteInvitationModalService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.offer?.currentValue) {
			this.isLoading = false;
		}
	}

	doActionOnInvitation({ action }: { action: number }): void {
		const modalReference = this.onsiteInvitationModalService.openInvitationActionModal({ action });
		modalReference.result.then(({ reason = '' }: { reason: string }) => {
			this.InvitationAction.emit({ action, reason });
			this.isLoading = true;
		});
	}
}
