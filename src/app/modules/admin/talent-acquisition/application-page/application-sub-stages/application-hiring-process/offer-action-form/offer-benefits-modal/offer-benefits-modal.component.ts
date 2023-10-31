import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CalculatedBenefitsResponse } from '@shared/models/benefits.model';

@Component({
	selector: 'hyr-offer-benefits-modal',
	templateUrl: './offer-benefits-modal.component.html',
	styleUrls: ['./offer-benefits-modal.component.scss'],
})
export class OfferBenefitsModalComponent implements OnInit {
	@Input() calculatedBenefits!: CalculatedBenefitsResponse;
	@Input() currency = '';

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}
}
