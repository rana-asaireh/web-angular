import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-accept-reject-interview-modal',
	templateUrl: './accept-reject-interview-modal.component.html',
	styleUrls: ['./accept-reject-interview-modal.component.scss'],
	providers: [DatePipe],
})
export class AcceptRejectInterviewModalComponent {
	@Input() modalHeader = '';
	@Input() jobApplication!: Applicant;
	modalSchema: ModalWrapper = { title: this.modalHeader, type: 'submit', submitDisabled: false };

	constructor(public modal: NgbActiveModal) {}

	closeModal(refreshApplication: boolean): void {
		this.modal.close(refreshApplication);
	}
}
