import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { ApplicationOffer } from '@shared/models/application-offer.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-candidate-offer-letters-list',
	templateUrl: './candidate-offer-letters-list.component.html',
	styleUrls: ['./candidate-offer-letters-list.component.scss'],
})
export class CandidateOfferLettersListComponent implements OnInit, OnChanges {
	constructor(public modalService: NgbModal, private translateService: TranslateService) {}

	@Output() offerShared = new EventEmitter<any>();
	@Input() ApplicationOffers!: ApplicationOffer[];
	selectedOfferId = '';

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		this.ApplicationOffers = changes.ApplicationOffers.currentValue;
	}

	showShareOfferModal(offerId: string): void {
		this.selectedOfferId = offerId;

		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			`talent_acquisition.are_you_sure_want_to_share_this_offer_with_approvers`,
		);

		modal.result
			.then(result => {
				this.shareOfferLetter();
			})
			.catch(() => {})
			.finally();
	}

	shareOfferLetter(): void {
		console.log(this.selectedOfferId);
		console.log('shareOfferLetter');
		this.offerShared.emit(this.selectedOfferId);
	}
}
