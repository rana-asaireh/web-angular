import { Component, Input, OnInit } from '@angular/core';
import { EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-evaluation-form-head',
	templateUrl: './standard-evaluation-form-head.component.html',
	styleUrls: ['./standard-evaluation-form-head.component.scss'],
})
export class StandardEvaluationFormHeadComponent implements OnInit {
	@Input() showTitle = false;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];

	constructor() {}

	ngOnInit(): void {}
}
