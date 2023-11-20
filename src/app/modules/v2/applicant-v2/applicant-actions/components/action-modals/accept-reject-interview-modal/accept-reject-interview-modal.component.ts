import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-accept-reject-interview-modal',
	templateUrl: './accept-reject-interview-modal.component.html',
	styleUrls: ['./accept-reject-interview-modal.component.scss'],
	providers: [DatePipe],
})
export class AcceptRejectInterviewModalComponent implements OnInit {
	@Input() modalHeader = '';
	@Input() jobApplication!: Applicant;
	modalSchema: ModalWrapper = {
		title: '',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
		isHeaderWithBorder: true,
	};
	rejectedInterview = false;
	acceptedInterview = false;
	constructor(public modal: NgbActiveModal) {}
	ngOnInit(): void {
		this.modalSchema.title = this.modalHeader;
	}

	closeModal(refreshApplication: boolean): void {
		this.modal.close(refreshApplication);
	}
	rejectInterview(): void {
		this.rejectedInterview = true;
	}
	acceptInterview(): void {
		this.acceptedInterview = true;
	}
}
