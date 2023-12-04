import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-evaluation-results-modal',
	templateUrl: './evaluation-results-modal.component.html',
	styleUrls: ['./evaluation-results-modal.component.scss'],
})
export class EvaluationResultsModalComponent {
	@Input() evaluationResults: Evaluation[] = [];
	@Input() jobPost!: JobPostGETModel;
	@Input() interviewers: Interviewer[] = [];
	@Input() application!: Applicant;
	calculatedAverageScore = 0;
	scoreFullMark = 5;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.evaluation_details',
		isSubmitButtonShown: false,
	};
	@Input() interview?: InterviewGETModel;
	@Input() showApprovers = false;

	constructor(public modal: NgbActiveModal) {}
	averageScoreCalculated($event: { score: number; scoreFullMark: number }): void {
		[this.calculatedAverageScore, this.scoreFullMark] = [$event.score, $event.scoreFullMark];
	}
}
