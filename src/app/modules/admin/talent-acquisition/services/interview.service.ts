import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from './talent-acquisition.service';
import { EVALUATION_APPROVAL_STATUS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InterviewGETModel } from '@shared/models/interview.model';
import { InterviewListHistoryModalComponent } from '../application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-list-history-modal/interview-list-history-modal.component';
import { Applicant } from '@shared/models/applicant';

@Injectable({
	providedIn: 'root',
})
export class InterviewService {
	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	acceptRejectEvaluation(interviewId: string, status: number, approver?: string): Observable<void> {
		return new Observable(subscribe => {
			const modalReference = this.modalService.open(ModalComponent);
			modalReference.componentInstance.type = MODAL_TYPES.FORM;
			modalReference.componentInstance.submitLabel = 'others.ok';
			modalReference.componentInstance.header = this.translateService.instant(
				status === EVALUATION_APPROVAL_STATUS.ACCEPTED
					? 'talent_acquisition.accept_evaluation_result'
					: 'talent_acquisition.reject_evaluation_result',
			);
			modalReference.componentInstance.body = this.translateService.instant(
				status === EVALUATION_APPROVAL_STATUS.ACCEPTED
					? 'talent_acquisition.accept_evaluation_result_msg'
					: 'talent_acquisition.reject_evaluation_result_msg',
			);
			if (status === EVALUATION_APPROVAL_STATUS.REJECTED) {
				modalReference.componentInstance.inputs = [
					{
						key: 'reason',
						type: INPUT_BUILDER_TYPES.FREE_TEXT,
						label: 'talent_acquisition.reason',
						validations: {
							exists: true,
							min: 10,
						},
					},
				];
			}
			modalReference.result
				.then((formValue: { reason: string }) => {
					this.talentAcquisitionService
						.acceptRejectInterview(interviewId, {
							status,
							reason: formValue.reason,
							approver,
						})
						.subscribe(() => {
							this.toastService.show(
								this.translateService.instant(
									status === EVALUATION_APPROVAL_STATUS.ACCEPTED
										? 'talent_acquisition.evaluation_accepted_successfully'
										: 'talent_acquisition.evaluation_rejected_successfully',
								),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							subscribe.next();
						});
				})
				.catch(() => {});
		});
	}

	openEvaluationFormsModal(application: Applicant, interviews?: InterviewGETModel[]): void {
		if (interviews?.length) {
			const activeInterview = interviews.find(interivew => interivew.active);

			const modal = this.modalService.open(InterviewListHistoryModalComponent, {
				centered: true,
				size: 'xl',
				scrollable: true,
				windowClass: 'modal-dialog-scrollable',
			});
			modal.componentInstance.application = application;
			modal.componentInstance.jobPost = application.job_post;
			modal.componentInstance.interviewers = activeInterview?.interviewers;
			modal.componentInstance.evaluationResults = activeInterview?.evaluation;
			modal.componentInstance.interviewsHistory = interviews;
		} else {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.no_evaluation_forms_for_this_candidate'),
				{
					classname: 'bg-danger text-light',
				},
			);
		}
	}
}
