import { Component, Input } from '@angular/core';
import { EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-survey-form-head',
	templateUrl: './standard-survey-form-head.component.html',
	styleUrls: ['./standard-survey-form-head.component.scss'],
})
export class StandardSurveyFormHeadComponent {
	@Input() showTitle = false;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
}
