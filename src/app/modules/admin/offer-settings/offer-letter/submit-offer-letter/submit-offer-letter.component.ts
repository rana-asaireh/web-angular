import { Component, OnInit } from '@angular/core';
import { OfferLetterService } from '../service/offer-letter.service';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';
import { ActivatedRoute, Router } from '@angular/router';
import { OfferLetter } from '../../../../../shared/models/offer-letter';
import { REDIRECT_AFTER_TIME } from '../../../../../shared/constants';

@Component({
	selector: 'hyr-submit-offer-letter',
	templateUrl: './submit-offer-letter.component.html',
	styleUrls: ['./submit-offer-letter.component.scss'],
})
export class SubmitOfferLetterComponent implements OnInit {
	action = 'create';
	isLoading = false;
	mode = 'edit';
	errorMsg = '';
	successMsg = '';
	offerLetterId: string | null = '';
	alertType = ALERT_TYPES.SUCCESS;
	offerLetterItemDetails: OfferLetter = {
		_id: '',
		name: '',
		content: '',
	};
	constructor(
		private offerLetterService: OfferLetterService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
	) {
		// Get offer letter id
		this.offerLetterId = this.activatedRoute.snapshot.paramMap.get('id');
	}

	ngOnInit(): void {
		if (this.offerLetterId) {
			this.action = 'update';
			this.getOfferLetterDetails();
		}
	}

	getOfferLetterDetails(): void {
		// get offer letter details
		this.offerLetterService.getItem(this.offerLetterId).subscribe(
			(data: OfferLetter) => {
				this.offerLetterItemDetails = data;
			},
			() => {},
		);
	}

	preview(): void {
		this.mode = 'preview';
	}

	exitPreview(): void {
		this.mode = 'edit';
	}

	submitOfferLetterForm(offerLetterData: any): void {
		this.isLoading = true;
		this.errorMsg = '';
		this.successMsg = '';

		if (this.action === 'create') {
			this.offerLetterService.create(offerLetterData).subscribe(
				() => {
					this.successMsg = 'settings.offer_settings.new_offer_letter_added_successfully';
					this.isLoading = false;

					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/offer-settings/offer-letter']);
					}, REDIRECT_AFTER_TIME);
				},
				error => {
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
		} else {
			this.offerLetterService.update(offerLetterData, this.offerLetterId).subscribe(
				() => {
					this.successMsg = 'settings.offer_settings.offer_letter_updated_successfully';
					this.isLoading = false;

					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/offer-settings/offer-letter']);
					}, REDIRECT_AFTER_TIME);
				},
				error => {
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
		}
	}
}
