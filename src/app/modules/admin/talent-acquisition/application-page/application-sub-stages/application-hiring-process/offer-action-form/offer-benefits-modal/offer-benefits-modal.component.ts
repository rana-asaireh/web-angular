import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CalculatedBenefitsResponse } from '@shared/models/benefits.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SALARY_BENEFITS_VALUES } from '@shared/constants/general';

@Component({
	selector: 'hyr-offer-benefits-modal',
	templateUrl: './offer-benefits-modal.component.html',
	styleUrls: ['./offer-benefits-modal.component.scss'],
})
export class OfferBenefitsModalComponent {
	@Input() calculatedBenefits!: CalculatedBenefitsResponse;
	@Input() currency = '';
	modalSchema: ModalWrapper = {
		title: 'settings.offer_settings.select_benefit',
		isSubmitButtonShown: false,
		isHeaderWithBorder: true,
	};
	SALARY_BENEFITS_VALUES = SALARY_BENEFITS_VALUES;

	constructor(public activeModal: NgbActiveModal) {}
}
