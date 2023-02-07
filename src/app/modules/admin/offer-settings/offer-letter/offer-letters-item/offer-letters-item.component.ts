import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { OfferLetter } from '@shared/models/offer-letter';

@Component({
	selector: 'hyr-offer-letters-item',
	templateUrl: './offer-letters-item.component.html',
	styleUrls: ['./offer-letters-item.component.scss'],
})
export class OfferLettersItemComponent {
	@Input() offerLetterItem!: OfferLetter;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() canRestore = false;
	@Output() deleteRestoreClicked = new EventEmitter<any>();

	constructor(private router: Router) {}

	onUpdate(isPreview = false): void {
		this.router.navigate([`admin/offer-settings/offer-letter/update/${this.offerLetterItem._id}`], {
			state: { isPreview },
		});
	}
}
