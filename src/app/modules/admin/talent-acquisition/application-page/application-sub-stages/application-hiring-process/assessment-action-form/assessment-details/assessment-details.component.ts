import { Component, Input } from '@angular/core';
import { AssessmentSubmission } from '@shared/models/assessment.model';
import { TIME_ZONES } from '@shared/constants/general';
import { SUBMISSION_STATUS } from '@shared/constants/stages';

@Component({
	selector: 'hyr-assessment-details',
	templateUrl: './assessment-details.component.html',
	styleUrls: ['./assessment-details.component.scss'],
})
export class AssessmentDetailsComponent {
	@Input() assessment?: AssessmentSubmission;
	isResultCollapsed = true;
	TIME_ZONES = TIME_ZONES;
	SUBMISSION_STATUS = SUBMISSION_STATUS;

	getActionClass(): string {
		switch (this.assessment?.status) {
			case SUBMISSION_STATUS.PENDING:
				return 'text-warning';
			case SUBMISSION_STATUS.REJECTED:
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
