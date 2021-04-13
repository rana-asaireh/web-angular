import { Component, Input, OnInit } from '@angular/core';
import { ApplicationDetailService } from '../../../application-detail.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ApplicationOffer } from '@shared/models/application-offer.model';

@Component({
	selector: 'hyr-offer-action-form',
	templateUrl: './offer-action-form.component.html',
	styleUrls: ['./offer-action-form.component.scss'],
})
export class OfferActionFormComponent implements OnInit {
	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translationService: TranslateService,
	) {}

	@Input() applicationId = '';
	applicationOffers: ApplicationOffer[] = [];

	ngOnInit(): void {
		this.getApplicationOffers();
	}

	offerSubmitted($event: any): void {
		if (this.applicationId) {
			this.applicationDetailService.generateOfferLetter(this.applicationId, $event).subscribe((data: any) => {
				console.log(data);
				this.toastService.show(
					this.translationService.instant('talent_acquisition.offer_letter_generated_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
		}
	}

	// 0 rejected 1 accepted 2 pending
	getApplicationOffers(): void {
		if (this.applicationId) {
			this.applicationDetailService.getApplicationOffers(this.applicationId).subscribe((data: any) => {
				this.applicationOffers = data;
			});
		}
	}

	offerShared(offerId: string): void {
		console.log(offerId);
		this.applicationDetailService.shareOfferLetterWithApprovals(offerId).subscribe((data: any) => {
			console.log(data);
			this.toastService.show(this.translationService.instant('talent_acquisition.offer_shared_with_approver'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}
}
