import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { EvaluationApproversModalComponent } from '../evaluation-approvers/evaluation-approvers-modal/evaluation-approvers-modal.component';
import { EvaluationResultsModalComponent } from '../evaluation-results/evaluation-results-modal/evaluation-results-modal.component';

@Component({
	selector: 'hyr-interview-list-history-modal',
	templateUrl: './interview-list-history-modal.component.html',
	styleUrls: ['./interview-list-history-modal.component.scss'],
})
export class InterviewListHistoryModalComponent implements OnInit {
	@Input() interviewsHistory: InterviewGETModel[] | undefined;
	@Input() evaluationResults!: Evaluation[];
	@Input() jobPost!: JobPostGETModel;
	@Input() interviewersForActiveInterview!: Interviewer[];
	@Input() application!: Applicant;
	@Input() isEvaluation = false;
	modalSchema!: ModalWrapper;

	constructor(public modalService: NgbModal, public modal: NgbActiveModal) {}
	ngOnInit(): void {
		this.modalSchema = {
			title: this.isEvaluation ? 'talent_acquisition.evaluation' : 'talent_acquisition.interviews_history_list',
			isSubmitButtonShown: false,
		};
	}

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
		return this.application?.stages?.find(stage => {
			return stage.stage._id === interview.stage;
		})?.stage?.name;
	}
}
