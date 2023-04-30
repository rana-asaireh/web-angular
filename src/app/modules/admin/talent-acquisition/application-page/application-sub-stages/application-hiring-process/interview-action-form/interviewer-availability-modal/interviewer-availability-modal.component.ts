import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UserScheduleStatus } from '@shared/models/user.model';

@Component({
	selector: 'hyr-interviewer-availability-modal',
	templateUrl: './interviewer-availability-modal.component.html',
	styleUrls: ['./interviewer-availability-modal.component.scss'],
})
export class InterviewerAvailabilityModalComponent {
	@Input() busyTimes: UserScheduleStatus[] = [];

	constructor(public modal: NgbActiveModal) {}
}
