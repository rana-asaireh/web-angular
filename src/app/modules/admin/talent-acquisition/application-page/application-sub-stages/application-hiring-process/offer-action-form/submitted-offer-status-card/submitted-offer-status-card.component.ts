import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { TranslateService } from '@ngx-translate/core';
import { OfferReasonModalService } from '../offer-reason-modal.service';
import { capitalizeSentences } from '@shared/utilities/string';

@Component({
	selector: 'hyr-submitted-offer-status-card',
	templateUrl: './submitted-offer-status-card.component.html',
	styleUrls: ['./submitted-offer-status-card.component.scss'],
})
export class SubmittedOfferStatusCardComponent implements OnInit, OnChanges {
	@Input() activeOffer!: HireOfferModel;
	@Input() stageName = '';
	document = document;
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;
	isOfferApprovedByJobseeker?: number;

	constructor(public translateService: TranslateService, private offerReasonModalService: OfferReasonModalService) {}

	ngOnInit(): void {
		this.stageName = capitalizeSentences(this.stageName);
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.activeOffer) {
			this.checkJobseekerApprovalStatus();
		}
	}

	openReasonModal({ isApproved }: { isApproved: boolean }): void {
		this.offerReasonModalService.openReasonModal({
			reason: this.activeOffer?.approved_by_jobseeker?.reason || '',
			isApproved,
			stageName: this.stageName,
		});
	}

	checkJobseekerApprovalStatus() {
		this.isOfferApprovedByJobseeker = this.activeOffer?.approved_by_jobseeker?.approved;
	}
}
