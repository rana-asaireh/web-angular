import { Component, Input } from '@angular/core';
import { ASSESSMENT_SUBMISSION_STATUS, TIME_ZONES } from '@shared/constants';
import { AssessmentSubmission } from '@shared/models/assessment.model';

@Component({
	selector: 'hyr-assessment-details',
	templateUrl: './assessment-details.component.html',
	styleUrls: ['./assessment-details.component.scss'],
})
export class AssessmentDetailsComponent {
	@Input() assessment?: AssessmentSubmission;

	isResultCollapsed = true;
	TIME_ZONES = TIME_ZONES;
	ASSESSMENT_SUBMISSION_STATUS = ASSESSMENT_SUBMISSION_STATUS;

	getActionClass(): string {
		switch (this.assessment?.status) {
			case ASSESSMENT_SUBMISSION_STATUS.PENDING:
				return 'text-warning';
			case ASSESSMENT_SUBMISSION_STATUS.REJECTED:
				return 'text-error';
			default:
				return 'text-success';
		}
	}

	getResultClass(): string {
		if ((this.assessment?.total_score || 0) >= (this.assessment?.assessment?.pass_score || 0)) {
			return 'text-success';
		}

		return 'text-danger';
	}
}
