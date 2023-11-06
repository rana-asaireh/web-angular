import { Component, Input } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { HireOfferModel } from '@shared/models/hiring-offer.model';

@Component({
	selector: 'hyr-submitted-offer-status-card',
	templateUrl: './submitted-offer-status-card.component.html',
	styleUrls: ['./submitted-offer-status-card.component.scss'],
})
export class SubmittedOfferStatusCardComponent {
	@Input() activeOffer!: HireOfferModel;
	@Input() stageName = '';
	document = document;

	constructor(public translateService: TranslateService, private modalService: NgbModal) {}

	openReasonModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.reason');
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = reason;
	}
}
