import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Approver } from '@shared/models/stages.model';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { APPROVAL_STATUS } from '@shared/constants/general';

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
	APPROVAL_STATUS = APPROVAL_STATUS;

	constructor(public activeModal: NgbActiveModal, private modalService: NgbModal) {}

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

	openReasonModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.body = reason;
	}
}
