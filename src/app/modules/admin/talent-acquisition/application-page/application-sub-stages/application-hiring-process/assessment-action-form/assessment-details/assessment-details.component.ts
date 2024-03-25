import { Component, Input, OnInit } from '@angular/core';
import { AssessmentSubmission } from '@shared/models/assessment.model';
import { TIME_ZONES } from '@shared/constants/general';
import { SUBMISSION_STATUS } from '@shared/constants/stages';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssessmentHistoryModalComponent } from '../assessment-history-modal/assessment-history-modal.component';
import { ModalComponent } from '@shared/components/modal/modal.component';

@Component({
	selector: 'hyr-assessment-details',
	templateUrl: './assessment-details.component.html',
	styleUrls: ['./assessment-details.component.scss'],
})
export class AssessmentDetailsComponent implements OnInit {
	@Input() assessment?: AssessmentSubmission;
	@Input() assessmentSubmissionHistory?: AssessmentSubmission[];
	isResultCollapsed = true;
	TIME_ZONES = TIME_ZONES;
	SUBMISSION_STATUS = SUBMISSION_STATUS;
	reason: string | undefined;

	constructor(private modalService: NgbModal) {}

	ngOnInit(): void {
		this.reason = this.assessment?.response?.reason;
	}

	getActionClass(): string {
		switch (this.assessment?.status) {
			case SUBMISSION_STATUS.PENDING:
				return 'text-warning';
			case SUBMISSION_STATUS.REJECTED:
				return 'text-danger';
			case SUBMISSION_STATUS.INCOMPLETE:
				return 'text-danger';
			default:
				return 'text-success';
		}
	}

	getResultClass(): string {
		if ((this.assessment?.total_score || 0) >= (this.assessment?.assessment?.pass_score || 0)) {
			return 'text-darker-green';
		}

		return 'text-danger';
	}

	getResultBackgroundClass(): string {
		if ((this.assessment?.total_score || 0) >= (this.assessment?.assessment?.pass_score || 0)) {
			return 'bg-success-30';
		}

		return 'bg-danger-30';
	}

	viewAssessmentHistory(): void {
		const modalRef = this.modalService.open(AssessmentHistoryModalComponent, {
			size: 'xl',
			centered: true,
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});
		modalRef.componentInstance.assessmentSubmissionHistory = this.assessmentSubmissionHistory;
		modalRef.result.then(() => {}).catch(() => {});
	}

	openReasonModal(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.body = this.reason;
	}
}
