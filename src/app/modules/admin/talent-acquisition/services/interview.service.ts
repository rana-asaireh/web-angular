import { EventEmitter, Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { map, Observable, switchMap } from 'rxjs';
import { TalentAcquisitionService } from './talent-acquisition.service';
import { EVALUATION_APPROVAL_STATUS, MODAL_TYPE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { AuthService } from 'src/app/modules/auth/auth.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import {
	Interviewer,
	InterviewerSuggestedDatesItem,
	InterviewGETModel,
	RescheduleInterviewBody,
	Slot,
	SuggestedDate,
} from '@shared/models/interview.model';
import { InterviewListHistoryModalComponent } from '../application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-list-history-modal/interview-list-history-modal.component';
import { Applicant } from '@shared/models/applicant';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import {
	INTERVIEW_CHANNEL,
	INTERVIEW_TIME_TYPE,
	MEETING_LINK_SOURCE,
	MEETING_LINK_TYPES,
	RESCHEDULE_INTERVIEW_ACTIONS,
} from '@shared/constants/stages';
import { FormGroup } from '@angular/forms';
import { DynamicInput, IFullNgbTimeStruct, Option, SelectedDates } from '@shared/models/dynamic-input.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { INTERVIEWS_ACTION } from '@shared/constants/jobs';
import { InterviewDateTimePopUpComponent } from '@shared/components/interviews/interview-slot-details/interview-date-time-pop-up/interview-date-time-pop-up.component';
import { EvaluationFormGetModel } from '@shared/models/evaluation-forms.model';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewersCalendarViewModalComponent } from '../application-page/application-sub-stages/application-hiring-process/interview-action-form/interviewers-calendar-view-modal/interviewers-calendar-view-modal.component';
import { UserGroup, UserSchedule, UserScheduleStatus } from '@shared/models/user.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { hoursMinutesSeconds, yearMonthDay } from '@shared/utilities/dates';
import { UsersService } from '@modules/admin/users/services/users.service';
import { CALENDAR_AVAILABILITY } from '@shared/constants/users';
import { InterviewerAvailabilityModalComponent } from '../application-page/application-sub-stages/application-hiring-process/interview-action-form/interviewer-availability-modal/interviewer-availability-modal.component';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { InterviewFormModalComponent } from '@modules/admin/talent-acquisition/interview-form-modal/interview-form-modal.component';
import { ReasonForRejectionComponent } from '@modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { UserGroupService } from '@modules/admin/users/user-group.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Admin } from '@shared/models/admin.model';
import { INTERVIEW_GROUP_TYPE } from '@shared/constants/interviews';
import { EvaluationFormLayoutPreviewModalComponent } from '@modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview-modal/evaluation-form-layout-preview-modal.component';

@Injectable({
	providedIn: 'root',
})
export class InterviewService {
	websiteSettings!: WebsiteSettings;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private authService: AuthService,
		private http: HttpClient,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private usersService: UsersService,
		private processFilterService: ProcessFiltersService,
		private userGroupService: UserGroupService,
	) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	acceptRejectEvaluation({
		interviewId,
		status,
		approver,
		isOnBehalfOFAllApprovers = false,
	}: {
		interviewId: string;
		status: number;
		approver?: string;
		isOnBehalfOFAllApprovers?: boolean;
	}): Observable<void> {
		const evaluationResultMessage = this.getEvaluationApprovalModalMessage({
			status,
			isOnBehalfOFAllApprovers,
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
					const reasonValue = formValue?.reason;
					this.talentAcquisitionService
						.acceptRejectInterview(interviewId, {
							status,
							...(!!reasonValue && { reason: reasonValue }),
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

	sendZoomRequest(): Observable<string | undefined> {
		return new Observable(subscribe =>
			this.authService
				.zoomAuth({ clientId: this.websiteSettings?.zoom_settings?.required_fields?.client_id })
				.subscribe(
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

	sendMsRequest(): Observable<{ accessToken: string } | undefined> {
		const { client_id: clientId, authority } = this.websiteSettings?.msteams_settings?.required_fields || {};
		return new Observable(subscribe =>
			this.authService.microsoftAuth({ clientId, authority }).subscribe(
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

	sendWebexRequest(): Observable<string | undefined> {
		const { client_id, scope } = this.websiteSettings.webex_settings.required_fields;
		return new Observable(subscribe =>
			this.authService.webexAuth({ client_id, scope }).subscribe(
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

	sendGoogleMeetRequest(): Observable<string | undefined> {
		const clientId = this.websiteSettings?.google_meet_settings?.required_fields?.client_id;
		return this.authService.googleMeetAuth({ clientId }).pipe(
			switchMap(googleMeetAuthCode => this.authService.sendGoogleMeetAuthCode({ googleMeetAuthCode })),
			map((result: { data: { access_token: string } }) => result.data.access_token),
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
		const { google_meet_settings, msteams_settings, zoom_settings, webex_settings } = websiteSettings;
		const isGoogleMeetEnabled = google_meet_settings?.enabled;
		const isMsteamsEnabled = msteams_settings?.enabled;
		const isZoomEnabled = zoom_settings?.enabled;
		const isWebxEnabled = webex_settings?.enabled;
		return (
			this.isMsteamsIntegrationEnabled({ isMsteamsEnabled, meetingLinkType }) ||
			this.iszoomIntegrationEnabled({ isZoomEnabled, meetingLinkType }) ||
			this.isWebexIntegrationEnabled({ isWebxEnabled, meetingLinkType }) ||
			this.isGoogleMeetIntegrationEnabled({ isGoogleMeetEnabled, meetingLinkType })
		);
	}

	isMsteamsIntegrationEnabled({
		isMsteamsEnabled,
		meetingLinkType,
	}: {
		isMsteamsEnabled: boolean;
		meetingLinkType: string;
	}): boolean {
		return isMsteamsEnabled && meetingLinkType === MEETING_LINK_TYPES.MICROSOFT_TEAMS;
	}

	iszoomIntegrationEnabled({
		isZoomEnabled,
		meetingLinkType,
	}: {
		isZoomEnabled: boolean;
		meetingLinkType: string;
	}): boolean {
		return isZoomEnabled && meetingLinkType === MEETING_LINK_TYPES.ZOOM;
	}

	isWebexIntegrationEnabled({
		isWebxEnabled,
		meetingLinkType,
	}: {
		isWebxEnabled: boolean;
		meetingLinkType: string;
	}): boolean {
		return isWebxEnabled && meetingLinkType === MEETING_LINK_TYPES.WEBEX;
	}

	isGoogleMeetIntegrationEnabled({
		isGoogleMeetEnabled,
		meetingLinkType,
	}: {
		isGoogleMeetEnabled: boolean;
		meetingLinkType: string;
	}): boolean {
		return isGoogleMeetEnabled && meetingLinkType === MEETING_LINK_TYPES.GOOGLE_MEET;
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

	getEvaluationApprovalModalMessage({
		status,
		isOnBehalfOFAllApprovers,
	}: {
		status: EVALUATION_APPROVAL_STATUS;
		isOnBehalfOFAllApprovers: boolean;
	}): string {
		const approvalStatus =
			status === EVALUATION_APPROVAL_STATUS.ACCEPTED ? INTERVIEWS_ACTION.ACCEPT : INTERVIEWS_ACTION.REJECT;
		const userType = this.currentUserService.isSuperAdmin() && !isOnBehalfOFAllApprovers ? '_admin' : '';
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

	viewEvaluationFormContent({
		evaluationForm,
		evaluationFormLayoutContent,
		interview,
		currentEvaluation,
		scoreFullMark,
		isApproverView,
		evaluationFormActionSubmitted,
		formValue,
		score,
		viewOnly = false,
	}: {
		evaluationForm: EvaluationFormGetModel;
		evaluationFormLayoutContent: string;
		interview: InterviewGETModel;
		currentEvaluation?: Evaluation;
		scoreFullMark: number;
		isApproverView: boolean;
		evaluationFormActionSubmitted: EventEmitter<void>;
		formValue?: { [key: string]: string };
		score?: number;
		viewOnly?: boolean;
	}): void {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase();
		const form: FormGroup = new FormGroup({});
		const modal = this.modalService.open(EvaluationFormLayoutPreviewModalComponent, {
			size: 'xl',
		});
		const { first_name, last_name, jssi } = interview.job_application.jobseeker;
		const { categories, evaluation_marking_criteria, recommendation_options, name, show_comment } =
			evaluationForm || {};
		const { job_post_number, basic_details, extra_details } = interview?.job_post || {};
		const salary_scale_units = extra_details?.salary_scale_units || [];

		modal.componentInstance.categories = categories;
		modal.componentInstance.markingCriteria = evaluation_marking_criteria;
		modal.componentInstance.recommendationOptions = recommendation_options;
		modal.componentInstance.form = form;
		modal.componentInstance.candidateName = `${first_name} ${last_name}`;
		modal.componentInstance.candidate_reference_no = jssi;
		modal.componentInstance.position_id = job_post_number || '';
		modal.componentInstance.position_title = basic_details?.title || '';
		modal.componentInstance.level = salary_scale_units?.[0]?.translations?.[currentLang]?.name || '';
		modal.componentInstance.jobseeker = interview.job_application.jobseeker;
		modal.componentInstance.layoutVariables = {
			full_name: `${first_name} ${last_name}`,
			position: interview.job_application.job_post.basic_details.title,
		};
		modal.componentInstance.isPreview = interview.shared_with_approvers || viewOnly;
		modal.componentInstance.content = evaluationFormLayoutContent;
		modal.componentInstance.evaluationFormName = name;
		modal.componentInstance.interviewId = interview._id;
		modal.componentInstance.showComment = !!show_comment;
		modal.componentInstance.interviewers = interview.interviewers;
		modal.componentInstance.isApproverView = isApproverView;
		modal.componentInstance.interview = interview;
		modal.componentInstance.isSubmitted = !!currentEvaluation?.submitted;

		if (formValue) {
			modal.componentInstance.formValue = formValue;
		}
		if (score) {
			modal.componentInstance.disableForm = interview.shared_with_approvers || viewOnly;
			modal.componentInstance.totalScore = (score / 100.0) * scoreFullMark; // convert the score to out of 5
		}

		modal.result
			.then(() => {
				evaluationFormActionSubmitted.emit();
			})
			.catch(() => {})
			.finally();
	}

	openCalenderModal({ interviewers }: { interviewers: string[] }): void {
		const modal = this.modalService.open(InterviewersCalendarViewModalComponent, {
			size: 'xl',
		});
		modal.componentInstance.interviewers = interviewers;
	}
	getFilteredTimesFromSelectedDates(
		selectedDates: SelectedDates,
	): { filteredTimes: string[]; someOriginalTimesInvalid: boolean } {
		const filteredTimes: string[] = [];
		let isInvalidTime = false;

		Object.keys(selectedDates).forEach(date => {
			if (!selectedDates[date]?.slots?.value) {
				return;
			}
			selectedDates[date].slots.value.forEach((slotTime: { time: IFullNgbTimeStruct }) => {
				isInvalidTime = isInvalidTime || slotTime?.time?.hourIn12Format === '00';
				filteredTimes.push(yearMonthDay(selectedDates[date]) + 'T' + hoursMinutesSeconds(slotTime.time));
			});
		});

		return { filteredTimes, someOriginalTimesInvalid: isInvalidTime };
	}

	prepareFilteredInterviewTimes({
		formValue,
		selectedDates,
	}: {
		formValue: any;
		selectedDates: SelectedDates;
	}): {
		filteredTimes: string[];
		someOriginalTimesInvalid: boolean;
	} {
		if (formValue.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
			const { time, date } = formValue;
			const isInvalidTime = time?.hourIn12Format === '00';
			const filteredTimes = [yearMonthDay(date) + 'T' + hoursMinutesSeconds(time)];
			return {
				filteredTimes,
				someOriginalTimesInvalid: isInvalidTime,
			};
		} else {
			return this.getFilteredTimesFromSelectedDates(selectedDates);
		}
	}

	checkInterviewersAvailability({
		formValue,
		selectedDates,
	}: {
		formValue: any;
		selectedDates: SelectedDates;
	}): Observable<void> {
		return new Observable(subscriber => {
			if (!this.websiteSettings.microsoft_settings?.enabled) {
				return subscriber.next();
			}
			const { filteredTimes } = this.prepareFilteredInterviewTimes({ formValue, selectedDates });
			const body: UserSchedule = {
				duration:
					formValue.interviewDuration === 'custom' ? formValue.customDuration : formValue.interviewDuration,
				interviewers: formValue.interviewers,
				timezone: formValue.timeZone,
				interview_times: filteredTimes,
			};
			this.usersService.getSchedule(body).subscribe(
				(data: UserScheduleStatus[]) => {
					const busyTimes = data.filter(
						(time: UserScheduleStatus) => time.status === CALENDAR_AVAILABILITY.BUSY,
					);
					if (busyTimes.length) {
						const modal = this.modalService.open(InterviewerAvailabilityModalComponent, {
							size: 'lg',
						});
						modal.componentInstance.busyTimes = busyTimes;
						modal.componentInstance.interviewers = formValue.interviewers;
						modal.result
							.then(() => {
								subscriber.next();
							})
							.catch(() => {
								subscriber.error();
							});
					} else {
						subscriber.next();
					}
				},
				() => {
					subscriber.error();
				},
			);
		});
	}

	getInterviewAccessTokenDependingOnMeetingType({
		formValue,
	}: {
		formValue: any;
	}): Observable<{ submitted: boolean }> {
		return new Observable(subscriber => {
			let sendRequestObservable: Observable<string | undefined> | undefined;
			if (formValue.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED) {
				switch (formValue.meetingLinkType) {
					case MEETING_LINK_TYPES.ZOOM:
						sendRequestObservable = this.sendZoomRequest();
						break;
					case MEETING_LINK_TYPES.MICROSOFT_TEAMS:
						sendRequestObservable = this.sendMsRequest().pipe(map(result => result?.accessToken));
						break;
					case MEETING_LINK_TYPES.WEBEX:
						sendRequestObservable = this.sendWebexRequest();
						break;
					case MEETING_LINK_TYPES.GOOGLE_MEET:
						sendRequestObservable = this.sendGoogleMeetRequest();
						break;
				}
				sendRequestObservable?.subscribe(
					accessToken => {
						formValue.access_token = accessToken;
						subscriber.next({ submitted: true });
					},
					() => {
						subscriber.error({ submitted: true });
					},
				);
			} else {
				subscriber.next({ submitted: true });
			}
		});
	}

	openScheduleInterviewModal({
		applicantData,
		interviewAdditionalInputs,
	}: {
		applicantData: Applicant;
		interviewAdditionalInputs: DynamicInput[];
	}): Observable<{}> {
		return new Observable(subscriber => {
			//to get interviews history before opening the modal
			this.talentAcquisitionService
				.getInterviews(
					{ sort: 'created_at', limit: 100 },
					applicantData._id,
					'',
					applicantData.current_stage.stage._id,
				)
				.subscribe(interviews => {
					const interviewsHistory = this.processFilterService.parseResponse({
						data: interviews,
						page: 1,
					}).responseData?.docs;
					const modalReference = this.modalService.open(InterviewFormModalComponent, { size: 'xl' });
					modalReference.componentInstance.application = applicantData;
					modalReference.componentInstance.interviewAdditionalInputs = interviewAdditionalInputs;
					modalReference.componentInstance.interviewsHistory = interviewsHistory;
					modalReference.componentInstance.viewInterviewersCalendarClicked.subscribe(
						(interviewers: string[]) => {
							this.openCalenderModal({ interviewers });
						},
					);
					modalReference.result
						.then(() => {
							subscriber.next();
						})
						.catch(() => {
							subscriber.error();
						});
				});
		});
	}

	openRejectionModal({ reasonForm }: { reasonForm: FormGroup }): NgbModalRef {
		//TODO: move it to shared compoent and unify it across all other composnents where it is used.
		const modalReference = this.modalService.open(ReasonForRejectionComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.form = reasonForm;
		return modalReference;
	}

	openAcceptProfileModal({ submitLabel, title }: { submitLabel?: string; title?: string } = {}): NgbModalRef {
		//TODO: move it to shared compoent and unify it across all other composnents where it is used.
		const modalReference = this.modalService.open(AcceptProfileModalComponent);
		const componentInstance = modalReference.componentInstance;
		componentInstance.fromCandidateSite = true;
		componentInstance.enableCandidateSuggestedInterviewDates = this.websiteSettings?.enable_candidate_suggested_interview_dates;
		componentInstance.isApproveReasonRequired = true;
		componentInstance.shouldAddDefaultDate = false;
		componentInstance.shouldShowDeleteForSuggestedDate = true;
		if (title) {
			componentInstance.title = title;
		}
		if (submitLabel) {
			componentInstance.submitLabel = submitLabel;
		}
		return modalReference;
	}

	rejectInterview({
		easyApproval,
		interviewSlot,
		jobItem,
		reason,
		rescheduleInterviewData,
		onFailure,
	}: {
		easyApproval: boolean;
		interviewSlot: InterviewGETModel;
		jobItem: Applicant;
		reason: string;
		rescheduleInterviewData?: SuggestedDate;
		onFailure: () => void;
	}): void {
		const { dates = [], timezone = '', reason: rescheduleReason = '' } = rescheduleInterviewData || {};
		const body = {
			interview_slot: easyApproval
				? interviewSlot._id
				: (jobItem.interview_slot as Slot)?._id
				? (jobItem.interview_slot as Slot)?._id
				: (jobItem.interview_slot as string),
			job_application: jobItem._id,
			jobseeker: jobItem.jobseeker,
			reason: reason || rescheduleReason,
			interview_suggested_dates: {
				dates,
				timezone,
			},
		};

		this.talentAcquisitionService.rejectBulkInterview(body, {}).subscribe(
			() => {
				this.toastService.showToastMessage({
					message: this.translateService.instant('job_seeker.interview_rejected_successfully'),
					isWarning: false,
				});
				window.location.reload();
			},
			() => {
				onFailure();
			},
		);
	}

	isSpecialGroup({
		interviewersGroup,
	}: {
		interviewersGroup: Interviewer | InterviewerSuggestedDatesItem | UserGroup;
	}): boolean {
		return (
			((interviewersGroup as UserGroup)?.type ||
				(interviewersGroup as InterviewerSuggestedDatesItem).interviewer_group?.type) ===
			INTERVIEW_GROUP_TYPE.SPECIAL_GROUP
		);
	}

	openInterviewersGroupsModal({
		jobPost,
		interviewersGroup,
		isSubmitted,
	}: {
		jobPost: JobPostGETModel;
		interviewersGroup: Interviewer | InterviewerSuggestedDatesItem;
		isSubmitted: () => void;
	}): void {
		const groupId = interviewersGroup?.interviewer_group?._id || interviewersGroup?._id;
		const interviewersObject = interviewersGroup?.interviewer_group || interviewersGroup;

		if (this.isSpecialGroup({ interviewersGroup })) {
			const { hiringManagersOptions, hiringManagers } = this.usersService.getHiringManagersFromJobPost({
				jobPost,
			});
			this.openInterviewersSelectionModal({
				userGroup: interviewersObject as UserGroup,
				options: hiringManagersOptions || [],
				hiringManagers,
				interviewersObject,
				isSubmitted,
			});
		} else {
			this.userGroupService.getUserGroupById({ groupId }).subscribe({
				next: userGroup => {
					const options: Option[] =
						userGroup.admins?.map(({ _id, full_name = '' }) => {
							return { _id, option: full_name };
						}) || [];
					this.openInterviewersSelectionModal({ userGroup, options, interviewersObject, isSubmitted });
				},
			});
		}
	}

	private openInterviewersSelectionModal({
		userGroup,
		options,
		hiringManagers,
		interviewersObject,
		isSubmitted,
	}: {
		userGroup: UserGroup;
		options: Option[];
		hiringManagers?: Admin[];
		interviewersObject: any;
		isSubmitted: () => void;
	}): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.header =
			userGroup.type === INTERVIEW_GROUP_TYPE.SPECIAL_GROUP
				? 'talent_acquisition.hiring_managers'
				: 'talent_acquisition.interviewers';
		modalReference.componentInstance.confirmationType = MODAL_TYPE.SUBMIT;
		modalReference.componentInstance.inputs = this.getInterviewersGroupInputs({
			interviewersGroup: interviewersObject,
			options,
		});

		modalReference.result
			.then(({ admins, require_all_interviewers_to_submit_evaluation }) => {
				interviewersObject.admins = this.getSelectedInterviewers({
					interviewersObject,
					userGroup,
					hiringManagers,
					selectedAdminIds: admins,
				});
				interviewersObject.require_all_interviewers_to_submit_evaluation = !!require_all_interviewers_to_submit_evaluation;
				isSubmitted();
			})
			.catch(() => {});
	}

	private getSelectedInterviewers({
		interviewersObject,
		userGroup,
		hiringManagers = [],
		selectedAdminIds,
	}: {
		interviewersObject: any;
		userGroup: UserGroup;
		hiringManagers?: Admin[];
		selectedAdminIds: string[];
	}): Admin[] {
		const allPotentialInterviewers = [
			...(interviewersObject.admins || []),
			...(userGroup.admins || []),
			...hiringManagers,
		];

		return allPotentialInterviewers.filter((user: Admin, index: number, allUsers: Admin[]) => {
			const firstOccurrenceIndex = allUsers.findIndex((potentialUser: Admin) => potentialUser._id === user._id);
			return firstOccurrenceIndex === index && selectedAdminIds.includes(user._id);
		});
	}

	getInterviewersGroupInputs({
		interviewersGroup,
		options = [],
	}: {
		interviewersGroup: Interviewer | InterviewerSuggestedDatesItem | UserGroup;
		options?: Option[];
	}): DynamicInput[] {
		const currentOption = interviewersGroup?.admins?.map(({ _id, full_name }) => {
			return { key: _id, value: full_name || '' };
		});
		return [
			...(this.isSpecialGroup({ interviewersGroup })
				? [
						{
							key: 'require_all_interviewers_to_submit_evaluation',
							value: interviewersGroup.require_all_interviewers_to_submit_evaluation,
							label: 'talent_acquisition.require_all_interviewers_to_submit_evaluation',
							type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
							config: {
								isSwitch: true,
								hideTopLabel: true,
							},
						},
				  ]
				: []),
			{
				key: 'admins',
				answer: interviewersGroup?.admins?.map(({ _id }) => _id),
				label: 'talent_acquisition.interviewers',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				config: {
					multiple: true,
					currentOption,
				},
				options,
				validations: { exists: true },
			},
		];
	}
}
