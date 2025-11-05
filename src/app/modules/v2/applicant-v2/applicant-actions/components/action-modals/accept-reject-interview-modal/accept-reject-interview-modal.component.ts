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
	@Input() interviewSlot = false;
	isDisabledInterview = false;

	modalSchema: ModalWrapper = {
		title: '',
		isSubmitButtonShown: false,
		isHeaderWithBorder: true,
	};
	rejectedInterview = false;
	acceptedInterview = false;
	accepting = false;
	rejecting = false;

	constructor(public modal: NgbActiveModal) {}
	ngOnInit(): void {
		this.modalSchema.title = this.modalHeader;
		if (!this.interviewSlot) {
			this.modalSchema.isCloseButtonShown = false;
		}
	}

	closeModal(refreshApplication: boolean): void {
		this.accepting = false;
		this.rejecting = false;
		this.modal.close(refreshApplication);
	}

	rejectInterview(): void {
		this.rejectedInterview = true;
		this.rejecting = true;
	}

	acceptInterview(): void {
		this.acceptedInterview = true;
		this.accepting = true;
	}

	disabledupdate({ event }: { event: boolean }): void {
		this.isDisabledInterview = event;
	}
}
