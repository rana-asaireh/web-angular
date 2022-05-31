import { Component, Input, OnInit } from '@angular/core';
import { EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-survey-form-head',
	templateUrl: './standard-survey-form-head.component.html',
	styleUrls: ['./standard-survey-form-head.component.scss'],
})
export class StandardSurveyFormHeadComponent implements OnInit {
	@Input() showTitle = false;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];

	constructor() {}

	ngOnInit(): void {}
}
