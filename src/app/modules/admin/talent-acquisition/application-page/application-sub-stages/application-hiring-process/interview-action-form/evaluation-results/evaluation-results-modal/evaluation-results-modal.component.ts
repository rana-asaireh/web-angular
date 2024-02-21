import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-evaluation-results-modal',
	templateUrl: './evaluation-results-modal.component.html',
	styleUrls: ['./evaluation-results-modal.component.scss'],
})
export class EvaluationResultsModalComponent {
	@Input() title = 'talent_acquisition.evaluation_results';
	@Input() evaluationResults: Evaluation[] = [];
	@Input() jobPost!: JobPostGETModel;
	@Input() interviewers: Interviewer[] = [];
	@Input() application!: Applicant;
	@Input() interview?: InterviewGETModel;
	@Input() showApprovers = false;
	@Input() isHistory = false;

	constructor(public modal: NgbActiveModal) {}
}
