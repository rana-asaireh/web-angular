import { Component, OnInit } from '@angular/core';
import { OfferLetterService } from '../service/offer-letter.service';
import { ALERT_TYPES } from '../../../../shared/components/alert/alert.component';

@Component({
	selector: 'hyr-submit-offer-letter',
	templateUrl: './submit-offer-letter.component.html',
	styleUrls: ['./submit-offer-letter.component.scss'],
})
export class SubmitOfferLetterComponent implements OnInit {
	action = 'create';
	isLoading = false;
	errorMsg = '';
	successMsg = '';
	alertType = ALERT_TYPES.SUCCESS;
	constructor(private offerLetterService: OfferLetterService) {}

	ngOnInit(): void {}

	submitOfferLetterForm(offerLetterData: any): void {
		this.isLoading = true;
		this.errorMsg = '';
		this.successMsg = '';

		this.offerLetterService.create(offerLetterData).subscribe(
			data => {
				console.log(data);
				this.successMsg = 'settings.offer_settings.new_offer_letter_added_successfully';
				this.isLoading = false;
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	}
}
