import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from './talent-acquisition.service';
import { EVALUATION_APPROVAL_STATUS } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InterviewGETModel, RescheduleInterviewBody } from '@shared/models/interview.model';
import { InterviewListHistoryModalComponent } from '../application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-list-history-modal/interview-list-history-modal.component';
import { Applicant } from '@shared/models/applicant';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import {
	INTERVIEW_CHANNEL,
	MEETING_LINK_SOURCE,
	MEETING_LINK_TYPES,
	RESCHEDULE_INTERVIEW_ACTIONS,
} from '@shared/constants/stages';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { INTERVIEWS_ACTION } from '@shared/constants/jobs';
import { InterviewDateTimePopUpComponent } from '@shared/components/interviews/interview-slot-details/interview-date-time-pop-up/interview-date-time-pop-up.component';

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
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
	) {}

	acceptRejectEvaluation(interviewId: string, status: number, approver?: string): Observable<void> {
		const evaluationResultMessage = this.getEvaluationApprovalModalMessage({
			status,
		});

		return new Observable(subscribe => {
			const modalReference = this.modalService.open(ModalComponent, { centered: true });
			modalReference.componentInstance.type = MODAL_TYPES.FORM;
			modalReference.componentInstance.submitLabel = 'others.ok';
			modalReference.componentInstance.confirmationType = 'submit';
			modalReference.componentInstance.header = this.translateService.instant(
				status === EVALUATION_APPROVAL_STATUS.ACCEPTED
					? 'talent_acquisition.accept_evaluation_result'
					: 'talent_acquisition.reject_evaluation_result',
			);
			modalReference.componentInstance.body = `<div class="mb-2">  
					${this.translateService.instant(evaluationResultMessage)}
			</div>`;
			modalReference.componentInstance.inputs = [
				{
					key: 'reason',
					type: INPUT_BUILDER_TYPES.FREE_TEXT,
					label: 'talent_acquisition.reason_v2',
					validations: {
						exists: status === EVALUATION_APPROVAL_STATUS.REJECTED,
						min: 4,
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
					});
				},
			),
		);
	}

	sendMsRequest(websiteSettings: WebsiteSettings): Observable<{ accessToken: string } | undefined> {
		const msTeamsSettings = websiteSettings?.msteams_settings?.required_fields;
		return new Observable(subscribe =>
			this.authService.microsoftAuth(msTeamsSettings?.client_id, msTeamsSettings?.authority).subscribe(
				(response: { accessToken: string }) => {
					subscribe.next(response);
				},
				error => {
					this.toastService.show(error?.message, {
						classname: 'bg-danger text-light',
					});
					subscribe.error(error);
				},
			),
		);
	}

	sendWebexRequest(websiteSettings: WebsiteSettings): Observable<string | undefined> {
		return new Observable(subscribe =>
			this.authService.webexAuth(websiteSettings.webex_settings.required_fields).subscribe(
				code => {
					this.authService.sendWebexCodeAuth({ webexCode: code }).subscribe(
						result => {
							subscribe.next(result.data.access_token);
						},
						error => {
							subscribe.error(error);
						},
					);
				},
				error => {
					subscribe.error(error);
					this.toastService.show(error, {
						classname: 'bg-danger text-light',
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
			});
			modal.componentInstance.application = application;
			modal.componentInstance.jobPost = application.job_post;
			modal.componentInstance.interviewers = activeInterview?.interviewers;
			modal.componentInstance.evaluationResults = activeInterview?.evaluation;
			modal.componentInstance.interviewsHistory = interviews;
			modal.componentInstance.canViewEvaluationFormHistory = canViewEvaluationFormHistory;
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

	updateInterviewTypeRelatedFormControls(data: {
		interviewForm: FormGroup;
		interviewId: InputBase;
		interviewPassCode: InputBase;
		meetingLinkType: InputBase;
		locationDropdown: InputBase;
		meetingLinkSource: DynamicInput;
		interviewTypeValue: string;
	}): void {
		if (data.interviewTypeValue === INTERVIEW_CHANNEL.FACE_TO_FACE) {
			// here we need to locationDropdown input
			data.interviewForm.removeControl(data.interviewId.key);
			data.interviewForm.removeControl(data.interviewPassCode.key);
			data.interviewForm.removeControl(data.meetingLinkType.key);
			data.interviewForm.addControl(
				data.locationDropdown.key,
				this.inputsGeneratorService.generateFormControl(data.locationDropdown),
			);
			data.interviewForm.removeControl(data.meetingLinkSource.key);
		} else if (data.interviewTypeValue === INTERVIEW_CHANNEL.ONLINE) {
			// here we need to remove locationDropdown input if it exist
			data.interviewForm.removeControl(data.locationDropdown.key);
			data.interviewForm.addControl(
				data.interviewId.key,
				this.inputsGeneratorService.generateFormControl(data.interviewId),
			);
			data.interviewForm.addControl(
				data.interviewPassCode.key,
				this.inputsGeneratorService.generateFormControl(data.interviewPassCode),
			);
			data.interviewForm.addControl(
				data.meetingLinkType.key,
				this.inputsGeneratorService.generateFormControl(data.meetingLinkType),
			);
		} else {
			data.interviewForm.removeControl(data.interviewId.key);
			data.interviewForm.removeControl(data.interviewPassCode.key);
			data.interviewForm.removeControl(data.meetingLinkType.key);
			data.interviewForm.removeControl(data.meetingLinkSource.key);
			data.interviewForm.removeControl(data.locationDropdown.key);
		}
	}

	canShowMeetingLinkSourceType({
		websiteSettings,
		meetingLinkType,
	}: {
		websiteSettings: WebsiteSettings;
		meetingLinkType: string;
	}): boolean {
		return (
			this.isMsteamsIntegrationEnabled({ websiteSettings, meetingLinkType }) ||
			this.iszoomIntegrationEnabled({ websiteSettings, meetingLinkType }) ||
			this.isWebexIntegrationEnabled({ websiteSettings, meetingLinkType })
		);
	}

	isMsteamsIntegrationEnabled({
		websiteSettings,
		meetingLinkType,
	}: {
		websiteSettings: WebsiteSettings;
		meetingLinkType: string;
	}): boolean {
		return websiteSettings.msteams_settings?.enabled && meetingLinkType === MEETING_LINK_TYPES.MICROSOFT_TEAMS;
	}

	iszoomIntegrationEnabled({
		websiteSettings,
		meetingLinkType,
	}: {
		websiteSettings: WebsiteSettings;
		meetingLinkType: string;
	}): boolean {
		return websiteSettings?.zoom_settings?.enabled && meetingLinkType === MEETING_LINK_TYPES.ZOOM;
	}

	isWebexIntegrationEnabled({
		websiteSettings,
		meetingLinkType,
	}: {
		websiteSettings: WebsiteSettings;
		meetingLinkType: string;
	}): boolean {
		return websiteSettings?.webex_settings?.enabled && meetingLinkType === MEETING_LINK_TYPES.WEBEX;
	}

	meetingTypeUpdated({
		websiteSettings,
		interviewForm,
		interviewIdKey,
		meetingLinkSourceKey,
		interviewPassCodeKey,
	}: {
		websiteSettings: WebsiteSettings;
		interviewForm: FormGroup;
		interviewIdKey: string;
		meetingLinkSourceKey: string;
		interviewPassCodeKey: string;
	}): void {
		const interviewFormValue = interviewForm.value;
		const meetingLinkType = interviewFormValue.meetingLinkType;
		const canShowMeetingLinkSourceType = this.canShowMeetingLinkSourceType({
			websiteSettings,
			meetingLinkType,
		});
		if (!canShowMeetingLinkSourceType) {
			interviewForm.removeControl(meetingLinkSourceKey);
		}
		if (canShowMeetingLinkSourceType && interviewFormValue.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED) {
			interviewForm.get(interviewIdKey)?.disable();
			interviewForm.get(interviewPassCodeKey)?.disable();
		} else {
			interviewForm.get(interviewIdKey)?.enable();
			interviewForm.get(interviewPassCodeKey)?.enable();
		}
		interviewForm.controls?.interviewPassCode?.patchValue(
			websiteSettings?.online_meeting?.[interviewForm?.value?.meetingLinkType]?.passcode,
		);
		interviewForm.controls?.interviewId?.patchValue(
			websiteSettings?.online_meeting?.[interviewForm?.value?.meetingLinkType]?.link,
		);
	}

	getEvaluationApprovalModalMessage({ status }: { status: EVALUATION_APPROVAL_STATUS }): string {
		const approvalStatus =
			status === EVALUATION_APPROVAL_STATUS.ACCEPTED ? INTERVIEWS_ACTION.ACCEPT : INTERVIEWS_ACTION.REJECT;
		const userType = this.currentUserService.isSuperAdmin() ? '_admin' : '';
		return `talent_acquisition.${approvalStatus}_evaluation_result${userType}_msg`;
	}

	openTimeDetailsForInterview({ interview }: { interview: InterviewGETModel }): void {
		const timeSlots =
			interview?.time_slots?.map(slot => {
				return { time: slot, timezone: interview.timezone };
			}) || interview.slots;
		const interviewDateTimePopUp = this.modalService.open(InterviewDateTimePopUpComponent);
		interviewDateTimePopUp.componentInstance.timeSlots = timeSlots;
		interviewDateTimePopUp.result.then(
			() => {},
			() => {},
		);
	}

	checkIfBulkinterview({
		interview,
		isjobSeekerView,
	}: {
		interview: InterviewGETModel;
		isjobSeekerView: boolean;
	}): boolean {
		return !!(interview.start_from && !isjobSeekerView);
	}

	modifyGmtWithTimeZone({ timezone, timezoneOffset }: { timezone: string; timezoneOffset: string }): string {
		return `GMT ${timezoneOffset} ${timezone}`;
	}
}
