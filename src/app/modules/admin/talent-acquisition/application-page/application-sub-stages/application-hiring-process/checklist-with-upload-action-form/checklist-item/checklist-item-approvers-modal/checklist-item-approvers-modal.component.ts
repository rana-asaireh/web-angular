import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Approver } from '@shared/models/stages.model';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-checklist-item-approvers-modal',
	templateUrl: './checklist-item-approvers-modal.component.html',
	styleUrls: ['./checklist-item-approvers-modal.component.scss'],
})
export class ChecklistItemApproversModalComponent implements OnInit {
	@Input() approvers: Approver[] = [];
	generatedApprovers: Approver[] = [];
	CHECKLIST_STATUS_CODE = CHECKLIST_STATUS_CODE;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.approvers',
		isSubmitButtonShown: false,
		closeLabel: 'others.cancel',
	};
	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {
		this.generateApprovers();
	}

	generateApprovers(): void {
		const newApprovers = [];
		for (const approver of this.approvers) {
			newApprovers.push(approver);
			if (approver.reason) {
				break;
			}
		}
		this.generatedApprovers = [...newApprovers];
	}
}
