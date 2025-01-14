import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';

@Component({
	selector: 'hyr-submitted-offer-status-card',
	templateUrl: './submitted-offer-status-card.component.html',
	styleUrls: ['./submitted-offer-status-card.component.scss'],
})
export class SubmittedOfferStatusCardComponent implements OnChanges {
	@Input() activeOffer!: HireOfferModel;
	@Input() stageName = '';
	document = document;
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;
	isOfferApprovedByJobseeker?: number;

	constructor(private modalService: NgbModal) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.activeOffer) {
			this.checkJobseekerApprovalStatus();
		}
	}

	openReasonModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = reason;
	}

	checkJobseekerApprovalStatus() {
		this.isOfferApprovedByJobseeker = this.activeOffer?.approved_by_jobseeker?.approved;
	}
}
