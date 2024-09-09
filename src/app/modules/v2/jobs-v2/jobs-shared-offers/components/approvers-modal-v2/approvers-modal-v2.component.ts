import { Component, EventEmitter, Output } from '@angular/core';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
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
	sharedOffersStatus: { [key in string]: -1 | 1 | 2 } = {
		[SHARED_ITEM_STATUS.REJECTED]: -1,
		[SHARED_ITEM_STATUS.ACCEPTED]: 1,
		[SHARED_ITEM_STATUS.PENDING]: 2,
	};
}
