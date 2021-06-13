import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-offer-requisition-org-modal',
	templateUrl: './offer-requisition-org-modal.component.html',
	styleUrls: ['./offer-requisition-org-modal.component.scss'],
})
export class OfferRequisitionOrgModalComponent implements OnInit {
	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
