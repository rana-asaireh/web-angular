import { Component, Input } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { EvaluationApproversModalComponent } from '../evaluation-approvers/evaluation-approvers-modal/evaluation-approvers-modal.component';
import { EvaluationResultsModalComponent } from '../evaluation-results/evaluation-results-modal/evaluation-results-modal.component';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-interview-list-history-modal',
	templateUrl: './interview-list-history-modal.component.html',
	styleUrls: ['./interview-list-history-modal.component.scss'],
})
export class InterviewListHistoryModalComponent {
	@Input() interviewsHistory: InterviewGETModel[] | undefined;
	@Input() evaluationResults!: Evaluation[];
	@Input() jobPost!: JobPostGETModel;
	@Input() interviewersForActiveInterview!: Interviewer[];
	@Input() application!: Applicant;
	@Input() currentStage: Stage | undefined;
	@Input() canViewEvaluationFormHistory = true;

	constructor(
		public modalService: NgbModal,
		public modal: NgbActiveModal,
		private currentUserService: CurrentUserService,
	) {}

	viewEvaluationForms(interview: InterviewGETModel): void {
		const modal = this.modalService.open(EvaluationResultsModalComponent, {
			centered: true,
			size: 'xl',
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});

		modal.componentInstance.evaluationResults = interview.evaluation;
		modal.componentInstance.jobPost = this.jobPost;
		modal.componentInstance.interviewers = interview.interviewers;
		modal.componentInstance.application = this.application;
		modal.componentInstance.interview = interview;
		modal.componentInstance.isEvaluationFormHistory = !this.canViewEvaluationFormHistory;
		modal.result.then(
			() => {},
			() => {},
		);
	}
	viewApprovers(interview: InterviewGETModel): void {
		const modal = this.modalService.open(EvaluationApproversModalComponent, {
			centered: true,
			size: 'xl',
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});

		modal.componentInstance.editableMode = false;
		modal.componentInstance.interview = interview;
		modal.result.then(
			() => {},
			() => {},
		);
	}
	getStageName(interview: InterviewGETModel): string | undefined {
		const lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		return (
			this.currentStage?.translations?.[lang]?.name ||
			this.currentStage?.name ||
			this.application?.stages?.find(stage => {
				return stage.stage._id === interview.stage;
			})?.stage?.name
		);
	}
}
