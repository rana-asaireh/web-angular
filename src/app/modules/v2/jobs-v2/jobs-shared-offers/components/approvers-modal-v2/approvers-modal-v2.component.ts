import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-approvers-modal-v2',
	templateUrl: './approvers-modal-v2.component.html',
	styleUrls: ['./approvers-modal-v2.component.scss'],
})
export class ApproversModalV2Component implements OnInit {
	@Output() reasonClicked: EventEmitter<any> = new EventEmitter();

	approvers: any[] = [];
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.approver_status',
		isSubmitButtonShown: false,
	};
	steps: { status: string }[] = [];

	constructor() {}

	ngOnInit(): void {}
}
