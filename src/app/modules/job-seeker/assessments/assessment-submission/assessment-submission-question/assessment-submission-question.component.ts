import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AssessmentSubmission, AssessmentSubmissionAnswer } from '@shared/models/assessment.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-assessment-submission-question',
	templateUrl: './assessment-submission-question.component.html',
	styleUrls: ['./assessment-submission-question.component.scss'],
})
export class AssessmentSubmissionQuestionComponent implements OnChanges {
	@Input() submission?: AssessmentSubmission;
	@Input() question?: AssessmentSubmissionAnswer;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() timerEnd = new EventEmitter<void>();
	optionsInput?: DynamicInput;

	constructor() {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.question?.currentValue?._id && this.question?.question?.input_definition) {
			this.optionsInput = {
				...this.question.question.input_definition,
				key: 'answer',
				config: {
					...(this.question.question.input_definition?.config || {}),
					radioListClasses: 'flex-column question-options',
				},
			};
		}
	}

	timerEnded(): void {
		this.timerEnd.emit();
	}
}
