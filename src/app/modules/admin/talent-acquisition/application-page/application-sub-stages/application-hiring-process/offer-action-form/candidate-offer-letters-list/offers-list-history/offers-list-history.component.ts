import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { ApplicationDetailService } from '../../../../../application-detail.service';

@Component({
	selector: 'hyr-offers-list-history',
	templateUrl: './offers-list-history.component.html',
	styleUrls: ['./offers-list-history.component.scss'],
})
export class OffersListHistoryComponent implements OnInit {
	constructor(public modalService: NgbModal, private applicationDetailService: ApplicationDetailService) {}

	@Input() applicationId!: string;
	offersList!: HiringOfferModel[];

	ngOnInit(): void {
		this.getOffersList();
	}

	getOffersList(): void {
		if (this.applicationId) {
			this.applicationDetailService
				.getApplicationOffersHistory(this.applicationId, false)
				.subscribe((data: HiringOfferModel[]) => {
					this.offersList = data;
				});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
