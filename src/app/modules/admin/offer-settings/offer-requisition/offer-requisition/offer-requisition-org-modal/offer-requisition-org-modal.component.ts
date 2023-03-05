import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-offer-requisition-org-modal',
	templateUrl: './offer-requisition-org-modal.component.html',
	styleUrls: ['./offer-requisition-org-modal.component.scss'],
})
export class OfferRequisitionOrgModalComponent {
	modalSchema: ModalWrapper = {
		title: 'others.alert',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
	};
	constructor(public modal: NgbActiveModal) {}
}
