import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-accept-reject-interview-modal',
	templateUrl: './accept-reject-interview-modal.component.html',
	styleUrls: ['./accept-reject-interview-modal.component.scss'],
	providers: [DatePipe],
})
export class AcceptRejectInterviewModalComponent {
	@Input() modalHeader = '';
	@Input() jobApplication!: Applicant;

	constructor(public modal: NgbActiveModal) {}

	closeModal(refreshApplication: boolean): void {
		this.modal.close(refreshApplication);
	}
}
