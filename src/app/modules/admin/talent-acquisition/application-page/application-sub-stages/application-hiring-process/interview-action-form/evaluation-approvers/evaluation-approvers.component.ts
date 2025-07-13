import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { InterviewApprover, Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { APPROVAL_STATUS, EVALUATION_APPROVAL_STATUS } from '@shared/constants/general';
import { Evaluation } from '@shared/models/evaluation.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-evaluation-approvers',
	templateUrl: './evaluation-approvers.component.html',
	styleUrls: ['./evaluation-approvers.component.scss'],
})
export class EvaluationApproversComponent implements OnChanges {
	@Input() editableMode = true;
	@Input() activeInterview?: InterviewGETModel;
	@Output() refreshApplicant: EventEmitter<void> = new EventEmitter();
	EVALUATION_APPROVAL_STATUS = EVALUATION_APPROVAL_STATUS;
	document = document;
	canApprove = false;
	APPROVAL_STATUS = APPROVAL_STATUS;

	constructor(
		public currentUserService: CurrentUserService,
		private interviewService: InterviewService,
		private modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.activeInterview?.currentValue) {
			this.canApprove = !!(
				this.activeInterview?.approvers?.length &&
				!this.activeInterview?.approvers.some(
					(approver: InterviewApprover) => approver.status === EVALUATION_APPROVAL_STATUS.REJECTED,
				) &&
				this.activeInterview?.evaluation?.filter(
					(evaluation: Evaluation) =>
						evaluation.submitted &&
						this.isInterviewerSubmittedEvalution(this.activeInterview?.interviewers, evaluation),
				)?.length >= this.activeInterview?.interviewers?.filter(interviewer => !interviewer.listener)?.length
			);
		}
	}

	acceptReject(approver: InterviewApprover, status: number): void {
		this.interviewService
			.acceptRejectEvaluation({
				interviewId: this.activeInterview?._id || '',
				status,
				approver: approver.approver?._id,
				isOnBehalfOFAllApprovers: true,
			})
			.subscribe(() => {
				this.refreshApplicant.emit();
			});
	}

	isInterviewerSubmittedEvalution(interviewers: Interviewer[] | undefined, evaluation: Evaluation): boolean {
		const evaluatedBy = this.currentUserService.getBehalfOfUserOrUserId({ object: evaluation });
		return !!interviewers?.find(interviewer =>
			this.talentAcquisitionService.isEvaluationFormFilled({ evaluatedBy, interviewer }),
		);
	}
	openReasonModal({ reason }: { reason: string }): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = 'talent_acquisition.reason';
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = reason;
	}
}
