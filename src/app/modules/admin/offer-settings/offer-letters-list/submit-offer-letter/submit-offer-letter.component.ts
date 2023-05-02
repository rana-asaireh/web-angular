import { Component, OnInit } from '@angular/core';
import { OfferLetterService } from '../../offer-letter/service/offer-letter.service';
import { ActivatedRoute, Router } from '@angular/router';
import { OfferLetter, OfferLettersType } from '@shared/models/offer-letter';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { REDIRECT_AFTER_TIME, INPUT_ACTION } from '@shared/constants/general';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { RoutingDocService } from '../../routing-docs/service/routing-doc.service';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';
import { Location } from '@angular/common';
import { SalaryScaleService } from '../../salary-scale/service/salary-scale.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
@Component({
	selector: 'hyr-submit-offer-letter',
	templateUrl: './submit-offer-letter.component.html',
	styleUrls: ['./submit-offer-letter.component.scss'],
})
export class SubmitOfferLetterComponent implements OnInit {
	offerType!: OfferLettersType;
	INPUT_ACTION = INPUT_ACTION;
	action = INPUT_ACTION.CREATE;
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
	OFFER_LETTER_TYPES = OFFER_LETTER_TYPES;
	offerLetterTypeService = {
		[this.OFFER_LETTER_TYPES.OFFER_LETTER]: this.offerLetterService,
		[this.OFFER_LETTER_TYPES.ROUTING_DOCS]: this.routingDocService,
	};
	levels: SalaryScaleLevel[] = [];
	constructor(
		private offerLetterService: OfferLetterService,
		private route: ActivatedRoute,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
		private paginationService: PaginationService,
		private routingDocService: RoutingDocService,
		private location: Location,
		private salaryScaleService: SalaryScaleService,
	) {
		this.isPreview = this.router?.getCurrentNavigation()?.extras?.state?.isPreview;
	}

	ngOnInit(): void {
		this.offerLetterId = this.route.snapshot.paramMap.get('id');
		this.offerType = this.route.snapshot.data.type;
		if (this.offerLetterId) {
			this.action = INPUT_ACTION.UPDATE;
			this.getOfferLetterDetails();
		}
		if (this.isPreview) {
			this.preview();
		}
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.levels = result;
		});
	}

	getOfferLetterDetails(): void {
		// get offer letter details
		this.offerLetterTypeService[this.offerType].getItem(this.offerLetterId).subscribe(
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

		if (this.action === INPUT_ACTION.CREATE) {
			this.offerLetterTypeService[this.offerType].create(offerLetterData).subscribe(
				() => {
					this.onSubmitSuccess({
						message:
							this.offerType === this.OFFER_LETTER_TYPES.OFFER_LETTER
								? 'settings.offer_settings.new_offer_letter_added_successfully'
								: 'settings.offer_settings.new_routing_doc_added_successfully',
					});
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			this.offerLetterTypeService[this.offerType].update(offerLetterData, this.offerLetterId).subscribe(
				() => {
					this.onSubmitSuccess({
						message:
							this.offerType === this.OFFER_LETTER_TYPES.OFFER_LETTER
								? 'settings.offer_settings.offer_letter_updated_successfully'
								: 'settings.offer_settings.routing_doc_updated_successfully',
					});
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	onSubmitSuccess({ message }: { message: string }): void {
		this.toastService.show(this.translateService.instant(message), {
			classname: 'bg-success text-light',
		});

		// redirect to list after success
		setTimeout(() => {
			this.router.navigate(
				[
					`/admin/offer-settings/${
						this.offerType === this.OFFER_LETTER_TYPES.OFFER_LETTER ? 'offer-letter' : 'routing-docs'
					}`,
				],
				{
					queryParams:
						this.action === INPUT_ACTION.UPDATE
							? {
									...this.route.snapshot.queryParams,
									page: this.paginationService.getSelectedPage(),
							  }
							: {},
				},
			);
		}, REDIRECT_AFTER_TIME);
	}

	goBack(): void {
		if (this.mode === 'edit') {
			this.location.back();
		} else {
			this.exitPreview();
		}
	}
}
