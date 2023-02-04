import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { OfferLetter } from '@shared/models/offer-letter';

@Component({
	selector: 'hyr-offer-letters-item',
	templateUrl: './offer-letters-item.component.html',
	styleUrls: ['./offer-letters-item.component.scss'],
})
export class OfferLettersItemComponent implements OnInit {
	@Input() offerLetterItem!: OfferLetter;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() canRestore = false;
	@Output() updateClicked = new EventEmitter<any>();
	@Output() deleteClicked = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}
}
