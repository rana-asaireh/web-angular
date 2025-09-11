import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { OfferLetter } from '@shared/models/offer-letter';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-offer-letter-preview-modal',
	templateUrl: './offer-letter-preview-modal.component.html',
	styleUrls: ['./offer-letter-preview-modal.component.scss'],
})
export class OfferLetterPreviewModalComponent {
	@Input() offerLetterItem!: OfferLetter;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.preview',
		isSubmitButtonShown: false,
	};
	constructor(public activeModal: NgbActiveModal) {}

	close(): void {
		this.activeModal.close();
	}
}
