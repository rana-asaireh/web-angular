import { Component, Input, OnInit } from '@angular/core';
import { OFFER_STATUS, OFFER_SUBMISSION_STATUS } from '@shared/constants';
import { HiringOfferModel, Approver } from '@shared/models/hiring-offer.model';
import { Approvers } from '@shared/models/public-action-modal';

@Component({
	selector: 'hyr-shared-apprver-approver-info',
	templateUrl: './shared-apprver-approver-info.component.html',
	styleUrls: ['./shared-apprver-approver-info.component.scss'],
})
export class SharedApprverApproverInfoComponent implements OnInit {
	@Input() offer!: HiringOfferModel;
	approversStatus: Approvers[] = [];
	pendingStatusTranslations = OFFER_SUBMISSION_STATUS.PENDING;
	doneStatusTranslations = OFFER_SUBMISSION_STATUS.ACCEPTED;
	ngOnInit(): void {
		this.setUpApproversStatusList();
		// this.pendingStatusTranslations = this.translateService.instant(`settings.survey.${this.SURVEY_STATUS.PENDING}`);
	}

	setUpApproversStatusList(): void {
		this.offer.approvers.forEach((approver: Approver) => {
			this.approversStatus.push({
				apprverName: approver.approver.full_name,
				status: this.checkApproverStatus(approver),
			});
			console.log(this.approversStatus);
		});
	}

	checkApproverStatus(approver: Approver): string {
		if (approver.approved === OFFER_STATUS.REJECTED) {
			return OFFER_SUBMISSION_STATUS.REJECTED;
		} else if (approver.approved === OFFER_STATUS.ACCEPTED) {
			return OFFER_SUBMISSION_STATUS.ACCEPTED;
		} else if (approver.approved === OFFER_STATUS.WAITING) {
			return OFFER_SUBMISSION_STATUS.WAITING;
		} else if (approver.approved === OFFER_STATUS.PENDING) {
			return OFFER_SUBMISSION_STATUS.PENDING;
		} else {
			return OFFER_SUBMISSION_STATUS.UNKNOWN;
		}
	}
}
