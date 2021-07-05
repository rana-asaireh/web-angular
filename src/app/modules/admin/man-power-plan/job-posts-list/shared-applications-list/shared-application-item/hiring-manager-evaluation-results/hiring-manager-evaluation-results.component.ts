import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-hiring-manager-evaluation-results',
	templateUrl: './hiring-manager-evaluation-results.component.html',
	styleUrls: ['./hiring-manager-evaluation-results.component.scss'],
})
export class HiringManagerEvaluationResultsComponent implements OnInit {
	@Input() activeInterview!: InterviewGETModel;
	@Input() evaluationResults: EvaluationResult[] = [];
	allEvaluationResults: any[] = [];

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.evaluationResults.forEach(evaluationResult => this.allEvaluationResults.push(evaluationResult));
		this.activeInterview.interviewers.forEach(interviewer => {
			if (!this.evaluationResults.find(evaluationResult => evaluationResult.by._id === interviewer._id)) {
				this.allEvaluationResults.push({
					by: {
						first_name: interviewer.first_name,
						middle_name: interviewer.middle_name,
						last_name: interviewer.last_name,
					},
				});
			}
		});
	}
}
