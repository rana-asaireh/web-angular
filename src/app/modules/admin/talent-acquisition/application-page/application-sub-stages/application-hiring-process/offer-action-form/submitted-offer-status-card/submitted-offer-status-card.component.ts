import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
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

	constructor(public translateService: TranslateService) {}
}
