import { Component, Input, OnInit } from '@angular/core';
import { AssessmentSubmission } from '@shared/models/assessment.model';
import { ProcessLog } from '@shared/models/process-logs.model';

@Component({
	selector: 'hyr-assessment-process-log',
	templateUrl: './assessment-process-log.component.html',
	styleUrls: ['./assessment-process-log.component.scss'],
})
export class AssessmentProcessLogComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	activeAssessmentSubmission?: AssessmentSubmission;
	assessmentSubmissionHistory: AssessmentSubmission[] = [];

	ngOnInit(): void {
		this.activeAssessmentSubmission = this.processLog.assessment_submissions?.find(
			(submission: AssessmentSubmission) => submission.active,
		);
		this.assessmentSubmissionHistory = this.processLog.assessment_submissions?.filter(
			(submission: AssessmentSubmission) => !submission.active,
		);
	}
}
