import { Component, EventEmitter, Output } from '@angular/core';
import { APPROVAL_STATUS, SHARED_ITEM_STATUS } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Approver } from '@shared/models/shared-offers.model';

@Component({
	selector: 'hyr-approvers-modal-v2',
	templateUrl: './approvers-modal-v2.component.html',
	styleUrls: ['./approvers-modal-v2.component.scss'],
})
export class ApproversModalV2Component {
	@Output() reasonClicked: EventEmitter<any> = new EventEmitter();
	approvers: Approver[] = [];
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.approver_status',
		isSubmitButtonShown: false,
	};
	steps: { status: string }[] = [];
	APPROVAL_STATUS = APPROVAL_STATUS;
	sharedOffersStatus: { [key in string]: APPROVAL_STATUS } = {
		[SHARED_ITEM_STATUS.REJECTED]: APPROVAL_STATUS.REJECTED,
		[SHARED_ITEM_STATUS.ACCEPTED]: APPROVAL_STATUS.APPROVED,
		[SHARED_ITEM_STATUS.PENDING]: APPROVAL_STATUS.PENDING,
	};
}
