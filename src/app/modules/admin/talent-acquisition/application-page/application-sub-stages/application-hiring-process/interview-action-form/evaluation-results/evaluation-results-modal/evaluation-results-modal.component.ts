import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';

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
	calculatedAverageScore = 0;
	scoreFullMark = 5;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.evaluation_details',
		isSubmitButtonShown: false,
	};
	@Input() interview?: InterviewGETModel;
	@Input() showApprovers = false;
	@Input() isEvaluationFormHistory = false;
	@Input() canRequestRefillEvaluations = false;

	constructor(public modal: NgbActiveModal, private evaluationFormService: EvaluationFormService) {}

	openRefillModal(): void {
		const modalReference = this.evaluationFormService.openRefillEvaluationFormModal(
			this.interview?.interviewers as Interviewer[],
		);
		modalReference.result.then(result => {
			this.modal.close(result);
		});
	}

	fillAverageScore({ score, scoreFullMark }: { score: number; scoreFullMark: number }): void {
		this.calculatedAverageScore = score;
		this.scoreFullMark = scoreFullMark;
	}
}
