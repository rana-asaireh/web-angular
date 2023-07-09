import { Component, Input } from '@angular/core';
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { SuggestedDate } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-reschedule-interview-request-modal',
	templateUrl: './reschedule-interview-request-modal.component.html',
	styleUrls: ['./reschedule-interview-request-modal.component.scss'],
})
export class RescheduleInterviewRequestModalComponent {
	@Input() suggestedDates?: SuggestedDate;

	constructor(public modal: NgbActiveModal, private ngbModal: NgbModal, private translateService: TranslateService) {}

	openActionModal(accept: boolean): void {
		let modalReference: NgbModalRef;
		if (accept) {
			modalReference = this.ngbModal.open(ModalComponent);
			modalReference.componentInstance.header = this.translateService.instant(
				'talent_acquisition.accept_confirmation',
			);
			modalReference.componentInstance.body = this.translateService.instant('talent_acquisition.accept_body');
			modalReference.componentInstance.type = MODAL_TYPES.FORM;
		} else {
			modalReference = this.ngbModal.open(ModalComponent);
			modalReference.componentInstance.header = this.translateService.instant(
				'talent_acquisition.reject_confirmation',
			);
			modalReference.componentInstance.body = this.translateService.instant('talent_acquisition.reject_body');
			modalReference.componentInstance.type = MODAL_TYPES.FORM;
		}
		modalReference.result.then(() => {
			this.modal.close(accept);
		});
	}
}
