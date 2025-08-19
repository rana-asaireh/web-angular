import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';
import { OfferLetter, OfferLettersType } from '@shared/models/offer-letter';
import { OfferLetterPreviewModalComponent } from '../offer-letter-preview-modal/offer-letter-preview-modal.component';

@Component({
	selector: 'hyr-offer-letters-item',
	templateUrl: './offer-letters-item.component.html',
	styleUrls: ['./offer-letters-item.component.scss'],
})
export class OfferLettersItemComponent {
	@Input() offerLetterItem!: OfferLetter;
	@Input() offerType!: OfferLettersType;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() canRestore = false;
	@Output() deleteRestoreClicked = new EventEmitter<any>();
	OFFER_LETTER_TYPES = OFFER_LETTER_TYPES;
	constructor(private router: Router, private modalService: NgbModal) {}

	onUpdate(isPreview = false): void {
		if (isPreview) {
			const modalRef = this.modalService.open(OfferLetterPreviewModalComponent, {
				size: 'xl',
				centered: true,
			});
			modalRef.componentInstance.offerLetterItem = this.offerLetterItem;
		} else {
			// Navigate to edit page
			this.router.navigate(
				[
					`admin/offer-settings/${
						this.offerType === this.OFFER_LETTER_TYPES.OFFER_LETTER ? 'offer-letter' : 'routing-docs'
					}/update/${this.offerLetterItem._id}`,
				],
				{
					queryParams: { NavigateToList: isPreview, isPreview },
				},
			);
		}
	}
}
