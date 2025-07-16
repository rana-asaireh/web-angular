import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from './modal.component';

@Injectable({
	providedIn: 'root',
})
export class ModalService {
	constructor(private modalService: NgbModal) {}

	openReasonMessageModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent, { size: 'md' });
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = reason;
	}

	openConfirmationModal({ body }: { body: string }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.body = body;
		return modalReference;
	}
}
