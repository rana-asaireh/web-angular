import { Component, Input, OnInit } from '@angular/core';
import { EvaluationResult } from '@shared/models/evaluation-results.model';

@Component({
	selector: 'hyr-evaluation-results',
	templateUrl: './evaluation-results.component.html',
	styleUrls: ['./evaluation-results.component.scss'],
})
export class EvaluationResultsComponent implements OnInit {
	@Input() evaluationResults: EvaluationResult[] = [];

	constructor() {}

	ngOnInit(): void {}
}
