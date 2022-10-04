import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { Interviewer } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-evaluation-results-modal',
	templateUrl: './evaluation-results-modal.component.html',
	styleUrls: ['./evaluation-results-modal.component.scss'],
})
export class EvaluationResultsModalComponent {
	@Input() evaluationResults: EvaluationResult[] = [];
	@Input() jobPost!: JobPostGETModel;
	@Input() interviewers: Interviewer[] = [];
	@Input() application!: Applicant;

	constructor(public modal: NgbActiveModal) {}
}
