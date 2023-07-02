import { Component, Input } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserScheduleStatus } from '@shared/models/user.model';
import { InterviewersCalendarViewModalComponent } from '../interviewers-calendar-view-modal/interviewers-calendar-view-modal.component';

@Component({
	selector: 'hyr-interviewer-availability-modal',
	templateUrl: './interviewer-availability-modal.component.html',
	styleUrls: ['./interviewer-availability-modal.component.scss'],
})
export class InterviewerAvailabilityModalComponent {
	@Input() busyTimes: UserScheduleStatus[] = [];
	@Input() interviewers: String[] = [];

	constructor(public modal: NgbActiveModal, private modalService: NgbModal) {}

	viewSchedule(): void {
		const modal = this.modalService.open(InterviewersCalendarViewModalComponent, {
			size: 'xl',
			centered: true,
		});
		modal.componentInstance.interviewers = this.interviewers;
	}
}
