import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';
import { OfferLetter, OfferLettersType } from '@shared/models/offer-letter';
import { OfferLetterPreviewModalComponent } from '../offer-letter-preview-modal/offer-letter-preview-modal.component';
import { OFFER_SETTINGS_ROUTES } from '@shared/models/routes.constants';

@Component({
	selector: 'hyr-offer-letters-item',
	templateUrl: './offer-letters-item.component.html',
	styleUrls: ['./offer-letters-item.component.scss'],
})
export class OfferLettersItemComponent {
	@Input() offerLetterItem!: OfferLetter;
	@Input() offerType!: OfferLettersType;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() canRestore = false;
	@Output() deleteRestoreClicked = new EventEmitter<any>();
	OFFER_LETTER_TYPES = OFFER_LETTER_TYPES;
	constructor(private router: Router, private modalService: NgbModal) {}

	openPreviewOfferModal(): void {
		const modalRef = this.modalService.open(OfferLetterPreviewModalComponent, {
			size: 'xl',
			centered: true,
		});
		modalRef.componentInstance.offerLetterItem = this.offerLetterItem;
	}

	navigateToUpdatePage(isPreview: boolean): void {
		let pageRoute =
			this.offerType === this.OFFER_LETTER_TYPES.OFFER_LETTER
				? OFFER_SETTINGS_ROUTES.ADMIN_OFFER_SETTINGS_OFFER_LETTERS_UPDATE
				: OFFER_SETTINGS_ROUTES.ADMIN_OFFER_SETTINGS_ROUTING_DOCS_UPDATE;

		pageRoute = pageRoute.replace('$ID', this.offerLetterItem._id);

		this.router.navigate([pageRoute], {
			queryParams: { NavigateToList: isPreview, isPreview },
		});
	}

	onUpdate(isPreview = false): void {
		if (isPreview) {
			this.openPreviewOfferModal();
		} else {
			this.navigateToUpdatePage(isPreview);
		}
	}
}
