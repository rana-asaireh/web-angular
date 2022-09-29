import { Component, Input, OnInit } from '@angular/core';
import { Approvers, HireOfferModel } from '@shared/models/hiring-offer.model';
import { OFFER_STATUS } from '@shared/constants/general';
import { ACTION_STATUS } from '@shared/constants/stages';
import { Admin } from '@shared/models/admin.model';

@Component({
	selector: 'hyr-shared-approve-approver-info',
	templateUrl: './shared-approve-approver-info.component.html',
	styleUrls: ['./shared-approve-approver-info.component.scss'],
})
export class SharedApprverApproverInfoComponent implements OnInit {
	@Input() offer!: HireOfferModel;
	approversStatus: { apprverName: string; status: string }[] = [];
	pendingStatusTranslations = ACTION_STATUS.PENDING;
	doneStatusTranslations = ACTION_STATUS.ACCEPTED;

	ngOnInit(): void {
		this.setUpApproversStatusList();
		console.log(this.offer);
	}

	setUpApproversStatusList(): void {
		this.offer.approvers.forEach((approver: Approvers) => {
			this.approversStatus.push({
				apprverName: this.getApproversNames(approver.approver),
				status: this.checkApproverStatus(approver),
			});
		});
	}
	getApproversNames(approvers: Admin[]): string {
		let approversName = '';
		approvers.forEach((approver: Admin) => {
			approversName += `${approver.full_name} , `;
		});
		return approversName.slice(0, approversName.length - 3);
	}
	checkApproverStatus(approver: Approvers): string {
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
