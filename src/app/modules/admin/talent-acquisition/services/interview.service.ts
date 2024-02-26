import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from './talent-acquisition.service';
import { EVALUATION_APPROVAL_STATUS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InterviewGETModel, RescheduleInterviewBody } from '@shared/models/interview.model';
import { InterviewListHistoryModalComponent } from '../application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-list-history-modal/interview-list-history-modal.component';
import { Applicant } from '@shared/models/applicant';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { RESCHEDULE_INTERVIEW_ACTIONS } from '@shared/constants/stages';

@Injectable({
	providedIn: 'root',
})
export class InterviewService {
	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private authService: AuthService,
		private http: HttpClient,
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
			modalReference.componentInstance.inputs = [
				{
					key: 'reason',
					type: INPUT_BUILDER_TYPES.FREE_TEXT,
					label: 'talent_acquisition.reason',
					validations: {
						exists: status === EVALUATION_APPROVAL_STATUS.REJECTED,
						min: 10,
					},
				},
			];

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

	sendZoomRequest(websiteSettings: WebsiteSettings): Observable<string | undefined> {
		return new Observable(subscribe =>
			this.authService.zoomAuth(websiteSettings.zoom_settings.required_fields.client_id).subscribe(
				code => {
					this.authService.sendZoomCodeAuth(code).subscribe(
						(result: {
							data: {
								access_token: string;
								token_type: string;
								expires_in: number;
								scope: string;
							};
						}) => {
							subscribe.next(result.data.access_token);
						},
					);
				},
				error => {
					this.toastService.show(this.translateService.instant(error), {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			),
		);
	}

	sendMsRequest(websiteSettings: WebsiteSettings): Observable<{ accessToken: string } | undefined> {
		return new Observable(subscribe =>
			this.authService.microsoftAuth(websiteSettings.msteams_settings.required_fields?.client_id).subscribe(
				(response: { accessToken: string }) => {
					subscribe.next(response);
				},
				error => {
					this.toastService.show(error?.message, {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			),
		);
	}

	openEvaluationFormsModal(
		application: Applicant,
		interviews?: InterviewGETModel[],
		canViewEvaluationFormHistory = true,
	): void {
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
			modal.componentInstance.canViewEvaluationFormHistory = canViewEvaluationFormHistory;
			console.log(canViewEvaluationFormHistory);
		} else {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.no_evaluation_forms_for_this_candidate'),
				{
					classname: 'bg-danger text-light',
				},
			);
		}
	}

	rescheduleInterview(interviewId: string, body: RescheduleInterviewBody): Observable<Applicant> {
		return this.http.put<Applicant>(apiPaths.jobSeeker.rescheduleInterview.replace('{id}', interviewId), body);
	}

	acceptRejectRescheduleInterview(
		interviewId: string,
		body: { accept: boolean; reason?: string },
	): Observable<Applicant> {
		return this.http.put<Applicant>(
			apiPaths.admin.talentAcquisition.rescheduleInterviewAction.replace('{id}', interviewId),
			{
				action: body.accept ? RESCHEDULE_INTERVIEW_ACTIONS.ACCEPT : RESCHEDULE_INTERVIEW_ACTIONS.REJECT,
				...(body.reason && { reason: body.reason }),
			},
		);
	}
}
