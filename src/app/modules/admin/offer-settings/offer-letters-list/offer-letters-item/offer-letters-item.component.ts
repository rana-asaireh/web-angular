import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';
import { OfferLetter, OfferLettersType } from '@shared/models/offer-letter';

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
	constructor(private router: Router) {}

	onUpdate(isPreview = false): void {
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
