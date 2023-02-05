import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { OfferLetter } from '@shared/models/offer-letter';

@Component({
	selector: 'hyr-offer-letters-item',
	templateUrl: './offer-letters-item.component.html',
	styleUrls: ['./offer-letters-item.component.scss'],
})
export class OfferLettersItemComponent implements OnInit {
	@Input() offerLetterItem!: OfferLetter;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() canRestore = false;
	@Output() deleteRestoreClicked = new EventEmitter<any>();
	constructor(private router: Router) {}

	ngOnInit(): void {}

	onUpdate({ isPreview }: { isPreview: boolean }): void {
		this.router.navigate([`admin/offer-settings/offer-letter/update/${this.offerLetterItem._id}`], {
			state: { isPreview },
		});
	}
}
