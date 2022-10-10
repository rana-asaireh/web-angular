import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-offer-requisition-org-modal',
	templateUrl: './offer-requisition-org-modal.component.html',
	styleUrls: ['./offer-requisition-org-modal.component.scss'],
})
export class OfferRequisitionOrgModalComponent implements OnInit {
	modalSchema: ModalWrapper = {
		title: 'settings.offer_settings.offer_requisition_modal',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
	};
	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
