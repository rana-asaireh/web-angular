import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ApplicationOffer } from '@shared/models/application-offer.model';

@Component({
	selector: 'hyr-candidate-offer-letters-list',
	templateUrl: './candidate-offer-letters-list.component.html',
	styleUrls: ['./candidate-offer-letters-list.component.scss'],
})
export class CandidateOfferLettersListComponent implements OnInit, OnChanges {
	constructor() {}

	@Input() applicationOffers!: ApplicationOffer[];

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		this.applicationOffers = changes.applicationOffers.currentValue;
	}
}
