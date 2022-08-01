import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-accept-reject-interview-modal',
	templateUrl: './accept-reject-interview-modal.component.html',
	styleUrls: ['./accept-reject-interview-modal.component.scss'],
	providers: [DatePipe],
})
export class AcceptRejectInterviewModalComponent implements OnInit {
	@Input() modalHeader = '';
	@Input() modalBody = '';
	@Input() jobApplication!: Applicant;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}

	closeModal(refreshApplication: boolean): void {
		this.modal.close(refreshApplication);
	}
}
