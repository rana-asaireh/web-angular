import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { EvaluationApproversModalComponent } from '../evaluation-approvers/evaluation-approvers-modal/evaluation-approvers-modal.component';
import { EvaluationResultsModalComponent } from '../evaluation-results/evaluation-results-modal/evaluation-results-modal.component';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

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
	@Input() currentStage: Stage | undefined;
	modalSchema!: ModalWrapper;
	@Input() canViewEvaluationFormHistory = true;

	constructor(
		public modalService: NgbModal,
		public modal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.isEvaluation ? 'talent_acquisition.evaluation' : 'talent_acquisition.interviews_history_list',
			isSubmitButtonShown: false,
		};
		const currentApplicationStage = this.application?.current_stage;
		if (!this.currentStage && currentApplicationStage) {
			this.currentStage = currentApplicationStage?.stage;
		}
	}

	viewEvaluationForms(interview: InterviewGETModel): void {
		const { job_post_number, basic_details, extra_details } = this.application?.job_post || {};
		const salary_scale_units = extra_details?.salary_scale_units || [];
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
		modal.componentInstance.position_id = job_post_number || '';
		modal.componentInstance.position_title = basic_details?.title || '';
		modal.componentInstance.level = this.getFieldTranslation.transform(salary_scale_units?.[0] || '');
		modal.result.then(
			() => {},
			() => {},
		);
	}
	viewApprovers(interview: InterviewGETModel): void {
		const modal = this.modalService.open(EvaluationApproversModalComponent, {
			centered: true,
			scrollable: true,
			size: 'lg',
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
