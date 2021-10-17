import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';

@Component({
	selector: 'hyr-submitted-offer-status-card',
	templateUrl: './submitted-offer-status-card.component.html',
	styleUrls: ['./submitted-offer-status-card.component.scss'],
})
export class SubmittedOfferStatusCardComponent implements OnInit {
	documentObj = document;

	constructor(public translateService: TranslateService) {}

	@Input() activeOffer!: HiringOfferModel;

	ngOnInit(): void {}
}
