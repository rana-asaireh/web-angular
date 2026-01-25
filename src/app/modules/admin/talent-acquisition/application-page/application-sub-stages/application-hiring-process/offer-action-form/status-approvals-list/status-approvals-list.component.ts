import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { capitalizeSentences } from '@shared/utilities/string';
import { OfferReasonModalService } from '../offer-reason-modal.service';

@Component({
	selector: 'hyr-status-approvals-list',
	templateUrl: './status-approvals-list.component.html',
	styleUrls: ['./status-approvals-list.component.scss'],
})
export class StatusApprovalsListComponent implements OnInit {
	@Input() activeOffer!: HireOfferModel;
	@Input() stageName = '';
	document = document;
	APPROVAL_STATUS = APPROVAL_STATUS;

	constructor(public translateService: TranslateService, private offerReasonModalService: OfferReasonModalService) {}

	ngOnInit(): void {
		this.stageName = capitalizeSentences(this.stageName);
	}

	openReasonModal({ reason, isApproved }: { reason: string; isApproved: boolean }): void {
		this.offerReasonModalService.openReasonModal({ reason, isApproved, stageName: this.stageName });
	}
}
