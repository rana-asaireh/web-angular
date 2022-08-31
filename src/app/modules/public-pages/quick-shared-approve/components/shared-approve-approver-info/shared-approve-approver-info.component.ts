import { Component, Input, OnInit } from '@angular/core';
import { HiringOfferModel, Approver } from '@shared/models/hiring-offer.model';
import { Approvers } from '@shared/models/public-action-modal';
import { OFFER_STATUS } from '@shared/constants/general';
import { ACTION_STATUS } from '@shared/constants/stages';

@Component({
	selector: 'hyr-shared-approve-approver-info',
	templateUrl: './shared-approve-approver-info.component.html',
	styleUrls: ['./shared-approve-approver-info.component.scss'],
})
export class SharedApprverApproverInfoComponent implements OnInit {
	@Input() offer!: HiringOfferModel;
	approversStatus: Approvers[] = [];
	pendingStatusTranslations = ACTION_STATUS.PENDING;
	doneStatusTranslations = ACTION_STATUS.ACCEPTED;

	ngOnInit(): void {
		this.setUpApproversStatusList();
	}

	setUpApproversStatusList(): void {
		this.offer.approvers.forEach((approver: Approver) => {
			this.approversStatus.push({
				apprverName: approver.approver.full_name,
				status: this.checkApproverStatus(approver),
			});
		});
	}

	checkApproverStatus(approver: Approver): string {
		const actionModalInit = {
			[OFFER_STATUS.REJECTED]: {
				message: ACTION_STATUS.REJECTED,
			},
			[OFFER_STATUS.ACCEPTED]: {
				message: ACTION_STATUS.ACCEPTED,
			},
			[OFFER_STATUS.WAITING]: {
				message: ACTION_STATUS.WAITING,
			},
			[OFFER_STATUS.PENDING]: {
				message: ACTION_STATUS.PENDING,
			},
		};
		return actionModalInit[approver.approved].message;
	}
}
