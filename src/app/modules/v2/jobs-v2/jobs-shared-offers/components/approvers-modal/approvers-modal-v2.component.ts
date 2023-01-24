import { Component, OnInit } from '@angular/core';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-approvers-modal-v2',
	templateUrl: './approvers-modal-v2.component.html',
	styleUrls: ['./approvers-modal-v2.component.scss'],
})
export class ApproversModalV2Component implements OnInit {
	approvers: any[] = [];
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;
	modalSchema: ModalWrapper = {
		title: 'Approver  Status',
		isSubmitButtonShown: false,
	};
	setps: { status: string }[] = [];
	constructor() {}

	ngOnInit(): void {
		this.initApproverArr(this.approvers);
	}

	initApproverArr(approvers: any): void {
		approvers?.forEach((approver: any) => {
			this.setps.push({ status: this.getStatus(approver) });
		});
	}

	getStatus(approver: any): string {
		if (approver.approved === this.SHARED_ITEM_STATUS.ACCEPTED) {
			return 'approved';
		} else if (approver.approved === this.SHARED_ITEM_STATUS.REJECTED) {
			return 'rejected';
		}
		return '';
	}
}
