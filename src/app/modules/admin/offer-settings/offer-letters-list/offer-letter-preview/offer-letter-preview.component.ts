import { Component, EventEmitter, Input, Output } from '@angular/core';
import { OfferLetter } from '@shared/models/offer-letter';

@Component({
	selector: 'hyr-offer-letter-preview',
	templateUrl: './offer-letter-preview.component.html',
	styleUrls: ['./offer-letter-preview.component.scss'],
})
export class OfferLetterPreviewComponent {
	@Output() exitPreviewClicked = new EventEmitter<any>();
	@Input() offerLetterItemDetails: OfferLetter = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
