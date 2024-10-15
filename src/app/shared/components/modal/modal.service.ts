import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from './modal.component';

@Injectable({
	providedIn: 'root',
})
export class ModalService {
	constructor(private translateService: TranslateService, private modalService: NgbModal) {}

	openReasonMessageModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent, { size: 'md' });
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.reason_v2');
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = reason;
	}

	openConfirmationModal({ body }: { body: string }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent, {
			centered: true,
		});
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.body = this.translateService.instant(body);
		return modalReference;
	}
}
