import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CalculatedBenefits } from '@shared/models/benefits.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-offer-benefits-modal',
	templateUrl: './offer-benefits-modal.component.html',
	styleUrls: ['./offer-benefits-modal.component.scss'],
})
export class OfferBenefitsModalComponent implements OnInit {
	@Input() benefits: CalculatedBenefits[] = [];
	defaultCurrency = '';

	constructor(public activeModal: NgbActiveModal, private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}
}
