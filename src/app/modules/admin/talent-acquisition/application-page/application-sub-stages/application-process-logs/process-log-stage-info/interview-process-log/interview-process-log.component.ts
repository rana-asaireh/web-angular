import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { InterviewGETModel } from '@shared/models/interview.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { InterviewListHistoryModalComponent } from '../../../application-hiring-process/interview-action-form/interview-list-history-modal/interview-list-history-modal.component';
import { Applicant } from '@shared/models/applicant';
@Component({
	selector: 'hyr-interview-process-log',
	templateUrl: './interview-process-log.component.html',
	styleUrls: ['./interview-process-log.component.scss'],
})
export class InterviewProcessLogComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	@Input() application!: Applicant;
	// Latest interview
	activeInterview!: InterviewGETModel;
	interviewHistory: InterviewGETModel[] = [];

	constructor(private modalService: NgbModal) {}

	ngOnInit(): void {
		if (this.processLog?.interviews?.length) {
			this.activeInterview = this.processLog.interviews[0];
			if (this.processLog.interviews.length > 1) {
				this.interviewHistory = this.processLog.interviews;
			}
		}
	}

	showInterviewHistory(): void {
		const modal = this.modalService.open(InterviewListHistoryModalComponent, {
			size: 'xl',
			centered: true,
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.interviewsHistory = this.interviewHistory;

		modal.result.then(
			() => {},
			() => {},
		);
	}
}
