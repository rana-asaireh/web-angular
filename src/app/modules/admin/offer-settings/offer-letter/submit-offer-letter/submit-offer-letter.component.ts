import { Component, OnInit } from '@angular/core';
import { OfferLetterService } from '../service/offer-letter.service';
import { ActivatedRoute, Router } from '@angular/router';
import { OfferLetter } from '@shared/models/offer-letter';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

@Component({
	selector: 'hyr-submit-offer-letter',
	templateUrl: './submit-offer-letter.component.html',
	styleUrls: ['./submit-offer-letter.component.scss'],
})
export class SubmitOfferLetterComponent implements OnInit {
	action = 'create';
	isLoading = false;
	mode = 'edit';
	offerLetterId: string | null = '';
	offerLetterItemDetails: OfferLetter = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};
	isPreview = false;
	constructor(
		private offerLetterService: OfferLetterService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
		private paginationService: PaginationService,
	) {
		// Get offer letter id
		this.offerLetterId = this.activatedRoute.snapshot.paramMap.get('id');
		this.isPreview = this.router?.getCurrentNavigation()?.extras?.state?.isPreview;
	}

	ngOnInit(): void {
		if (this.offerLetterId) {
			this.action = 'update';
			this.getOfferLetterDetails();
		}
		if (this.isPreview) {
			this.preview();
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

		if (this.action === 'create') {
			this.offerLetterService.create(offerLetterData).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.offer_settings.new_offer_letter_added_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.isLoading = false;
					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/offer-settings/offer-letter']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			this.offerLetterService.update(offerLetterData, this.offerLetterId).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.offer_settings.offer_letter_updated_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.isLoading = false;
					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/offer-settings/offer-letter'], {
							queryParams: {
								...this.activatedRoute.snapshot.queryParams,
								page: this.paginationService.getSelectedPage(),
							},
						});
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	goBack(): void {
		if (this.mode === 'edit') {
			this.router.navigate(['/admin/offer-settings/offer-letter']);
		} else {
			this.exitPreview();
		}
	}
}
