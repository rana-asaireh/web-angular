import { Component, Input } from '@angular/core';
import { AssessmentSubmission, AssessmentSubmissionAnswer } from '@shared/models/assessment.model';

@Component({
	selector: 'hyr-assessment-result',
	templateUrl: './assessment-result.component.html',
	styleUrls: ['./assessment-result.component.scss'],
})
export class AssessmentResultComponent {
	@Input() assessment?: AssessmentSubmission;

	constructor() {}

	getCorrectAnswer(answer: AssessmentSubmissionAnswer): string {
		return answer.question?.input_definition?.options?.find(option => option.with_checkbox)?.option || '';
	}
}
