import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { OFFER_INVITATION_STATUS } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { HireOfferModel } from '@shared/models/hiring-offer.model';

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

	constructor(public modalService: NgbModal, public translateService: TranslateService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.offer?.currentValue) {
			this.isLoading = false;
		}
	}

	doActionOnInvitation({ action }: { action: number }): void {
		const modalReference = this.loadModalInvitationAction({ action });
		modalReference.result.then(({ reason = '' }: { reason: string }) => {
			this.InvitationAction.emit({ action, reason });
			this.isLoading = true;
		});
	}

	loadModalInvitationAction({ action }: { action: number }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			`talent_acquisition.${action ? 'accept_invitation' : 'rejection_reason'}`,
		);
		modalReference.componentInstance.body = action
			? this.translateService.instant('talent_acquisition.are_you_sure_you_want_to_accept_this_invitation')
			: '';
		modalReference.componentInstance.type = action ? MODAL_TYPES.CONFIRMATION : MODAL_TYPES.FORM;
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.closeLabel = 'talent_acquisition.cancel';
		modalReference.componentInstance.inputs = action
			? []
			: [
					{
						key: 'reason',
						label: '',
						type: INPUT_BUILDER_TYPES.FREE_TEXT,
						config: { hideTopLabel: true },
						validations: {
							exists: true,
							min: 10,
						},
					},
			  ];
		return modalReference;
	}
}
