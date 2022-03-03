import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OfferLetter } from '@shared/models/offer-letter';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { RoutingDoc } from '@shared/models/routing-doc';
import { RoutingDocService } from '../service/routing-doc.service';

@Component({
	selector: 'hyr-submit-routing-doc',
	templateUrl: './submit-routing-doc.component.html',
	styleUrls: ['./submit-routing-doc.component.scss'],
})
export class SubmitRoutingDocComponent implements OnInit {
	action = 'create';
	isLoading = false;
	mode = 'edit';
	offerLetterId: string | null = '';
	routingDocItemDetails: RoutingDoc = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};
	constructor(
		private routingDocService: RoutingDocService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {
		this.offerLetterId = this.activatedRoute.snapshot.paramMap.get('id');
	}

	ngOnInit(): void {
		if (this.offerLetterId) {
			this.action = 'update';
			this.getOfferLetterDetails();
		}
	}

	getOfferLetterDetails(): void {
		this.routingDocService.getItem(this.offerLetterId).subscribe((data: OfferLetter) => {
			this.routingDocItemDetails = data;
		});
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
			this.routingDocService.create(offerLetterData).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.offer_settings.new_routing_doc_added_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.isLoading = false;
					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/offer-settings/routing-docs']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			this.routingDocService.update(offerLetterData, this.offerLetterId).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.offer_settings.routing_doc_updated_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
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
		}
	}

	goBack(): void {
		if (this.mode === 'edit') {
			this.router.navigate(['/admin/offer-settings/routing-docs']);
		} else {
			this.exitPreview();
		}
	}
}
