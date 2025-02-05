import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { EvaluationFormGetModel } from '@shared/models/evaluation-forms.model';
import {
	InterviewApprover,
	Interviewer,
	InterviewerSuggestedDate,
	InterviewGETModel,
	interviewType,
} from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { getDifferenceInDays, getDifferenceInMS } from '@shared/utilities/dates';
import { EvaluationFormService } from '../../../../evaluation-form/service/evaluation-form.service';
import { EvaluationFormLayoutPreviewComponent } from '../../../../evaluation-form/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { Option } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import {
	DAYS_OF_WEEK,
	EVALUATION_APPROVAL_STATUS,
	INTERVIEW_TYPES,
	NUMBER_ROUND_2_DIGITS,
	SVG_PATH,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { INTERVIEW_CHANNEL, MEETING_LINK_TYPES } from '@shared/constants/stages';
import { LocationsService } from '../../../../dropdown-values/locations/locations.service';
import spacetime from 'spacetime';
import { getClickableLink } from '@shared/utilities/url';
import { OrgStructureService } from '../../../../org-structure/service/org-structure.service';
import { ReminderFormModalComponent } from '@v2/reminder-v2/components/reminder-form-modal/reminder-form-modal.component';
import { REMINDERS_CATEGORY } from '@shared/constants/reminders';
import { Reminder } from '@shared/models/reminders.model';
import { Evaluation } from '@shared/models/evaluation.model';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { EvaluationResultsModalComponent } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-results/evaluation-results-modal/evaluation-results-modal.component';
import { Subscription } from 'rxjs';
import { ToastService } from '@shared/services/toast/toast.service';
import { viewFile } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { INTERVIEWS_ACTION } from '@shared/constants/jobs';
import { InterviewActions } from '@shared/models/interview.model';
import { SelectSuggestedDatesComponent } from '@shared/components/hyr-ui/components/select-suggested-dates/select-suggested-dates.component';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';

@Component({
	selector: 'hyr-interview-item',
	templateUrl: './interview-item.component.html',
	styleUrls: ['./interview-item.component.scss'],
	providers: [DatePipe],
})
export class InterviewItemComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	@Input() evaluationFormLayoutContent = '';
	@Input() interviewType!: interviewType;
	@Input() isShowInterviewDetails = true;
	@Output() evaluationFormSubmitted: EventEmitter<any> = new EventEmitter<any>();
	@Output() evaluationFormActionSubmitted: EventEmitter<any> = new EventEmitter<any>();
	@Output() suggestDatesSubmitted: EventEmitter<any> = new EventEmitter<any>();
	interviewers: string[] = [];
	interviewTimeStr = '';
	interviewDate!: Date;
	canFillEvaluation = false;
	daysUntilInterview = 0;
	evaluationForm: EvaluationFormGetModel | undefined;
	evaluator = '';
	evaluationFilled = false;
	hasPermission = false;
	currentEvaluation: Evaluation | undefined;
	fullNamePipe = new FullNamePipe();
	interviewChannel = INTERVIEW_CHANNEL;
	scoreFullMark = 5;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	currentApprover?: InterviewApprover;
	EVALUATION_APPROVAL_STATUS = EVALUATION_APPROVAL_STATUS;
	canApprove = false;
	allSubmitted = false;
	websiteSettings!: WebsiteSettings;
	timeZoneOffset?: string;
	isSuperAdmin = false;
	isSiteEmployer = false;
	getClickableLink = getClickableLink;
	MEETING_LINK_TYPES = [
		{
			value: MEETING_LINK_TYPES.ZOOM,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.ZOOM,
		},
		{
			value: MEETING_LINK_TYPES.MICROSOFT_TEAMS,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.MICROSOFT_TEAMS,
		},
		{
			value: MEETING_LINK_TYPES.GOOGLE_MEET,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.GOOGLE_MEET,
		},
		{
			value: MEETING_LINK_TYPES.WEBEX,
			imageClasses: 'img-sm mr-1',
			imageSrc: SVG_PATH.WEBEX,
		},
	];
	interviewActions: InterviewActions[] = [];
	currentMeetingLinkType = -1;
	GOOGLE_MAP_SVG = SVG_PATH.GOOGLE_MAPS;
	hiringManagers: string[] = [];
	recruiters: string[] = [];
	INTERVIEW_TYPES = INTERVIEW_TYPES;
	currentUserLanguage = '';
	isApproverView = false;
	websiteSettingsSubscription!: Subscription;
	hasShowProfilePermission = false;
	hasTeamFeedsPermission = false;
	msPerDay = 1000 * 60 * 60 * 24;
	canRequestRefillEvaluations = false;
	refillReason = '';
	jobTitle = '';
	interviewTypeTranslations = {
		[INTERVIEW_CHANNEL.ONLINE]: 'talent_acquisition.interview_channel.online_interview',
		[INTERVIEW_CHANNEL.FACE_TO_FACE]: 'talent_acquisition.interview_channel.face_to_face_interview',
		[INTERVIEW_CHANNEL.TELEPHONIC]: 'talent_acquisition.interview_channel.telephonic',
	};

	constructor(
		private datePipe: LocalizedDatePipe,
		public translate: TranslateService,
		private evaluationFormService: EvaluationFormService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private router: Router,
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private interviewService: InterviewService,
		public locationsService: LocationsService,
		private orgStructure: OrgStructureService,
		private toastService: ToastService,
		public talentAcquisitionService: TalentAcquisitionService,
		private extraFieldsService: ExtraFieldsService,
	) {}

	ngOnInit(): void {
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		const interviewTimeZoneOffset = spacetime.now(this.interview?.details?.timezone)?.offset() / 60;
		this.timeZoneOffset =
			interviewTimeZoneOffset >= 0 ? `+${interviewTimeZoneOffset}` : `${interviewTimeZoneOffset}`;
		this.checkPermissions();
		this.formatInterviewerStr();
		this.loadWebsiteSettings();
		this.checkIfMeetingTypeExists(this.interview?.details?.online_meetings?.[0]?.type);
		this.hiringManagers = this.orgStructure.fillHiringMangers(this.interview.job_application.job_post);
		this.recruiters = this.orgStructure.fillRecruiters(this.interview.job_application.job_post);
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.generateInterviewJobTitle();
		if (this.interview.additional_information) {
			this.formatExtraFieldValues();
		}
	}

	generateInterviewJobTitle() {
		const { basic_details, translations } = this.interview?.job_application?.job_post || {};
		this.jobTitle = translations?.[this.currentUserLanguage]?.title || basic_details?.title;
	}
	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		if (this.websiteSettings.interview_evaluation_approval_enabled) {
			this.checkApproval();
		}
		this.scoreFullMark = this.websiteSettings.evaluation_form_score;
		this.canRequestRefillEvaluations = this.websiteSettings.evaluation_form_refill_enabled;
		if (this.isShowInterviewDetails) {
			this.getInterviewTime();
		}
	}
	formatInterviewerStr(): void {
		const interviewrs: string[] = [];
		this.interview.interviewers.forEach(({ interviewer, refill_reasons_history }) => {
			if (interviewer) {
				interviewrs.push(this.fullNamePipe.transform(interviewer));
				if (interviewer._id === this.currentUserService.getUserData().user._id) {
					this.refillReason = refill_reasons_history?.[0]?.reason || '';
				}
			}
		});
		this.interviewers = interviewrs;
	}
	loadInterviewActions(): void {
		this.interviewActions = [
			{
				key: INTERVIEWS_ACTION.CV,
				label: 'man_power_plan.view_cv',
				icon: 'ri-file-text-fill',
				disabled: false,
				conditions: true,
			},
			{
				key: INTERVIEWS_ACTION.TEAM_FEEDS,
				label: 'talent_acquisition.team_feeds',
				icon: 'ri-team-fill',
				disabled: false,
				conditions: this.hasTeamFeedsPermission,
			},
			{
				key: INTERVIEWS_ACTION.VIEW_EVALUATION_FORM,
				label: 'talent_acquisition.view_evaluation_forms',
				icon: 'ri-file-2-fill',
				disabled: false,
				conditions: !!(
					(this.evaluationFilled && this.hasPermission) ||
					((this.currentApprover || this.isSuperAdmin) &&
						this.allSubmitted &&
						this.interview.shared_with_approvers)
				),
			},
			{
				key: INTERVIEWS_ACTION.VIEW_JOB_DETAILS,
				label: 'talent_acquisition.view_job_details',
				icon: 'ri-briefcase-4-fill',
				disabled: false,
				conditions: true,
			},
			{
				key: INTERVIEWS_ACTION.SET_UPDATE_REMINDER,
				label: this.interview.reminder
					? 'talent_acquisition.update_reminder_v2'
					: 'talent_acquisition.set_reminder_v2',
				icon: 'ri-notification-3-line',
				disabled: false,
				conditions: true,
			},
			{
				key: INTERVIEWS_ACTION.FILL_EVALUATION,
				label: 'talent_acquisition.fill_evaluation',
				icon: `${
					this.canFillEvaluation && this.hasPermission && !this.interview.shared_with_approvers
						? 'ri-article-line'
						: 'ri-lock-2-line'
				} fs-18`,
				disabled: !(this.canFillEvaluation && this.hasPermission && !this.interview.shared_with_approvers),
				conditions: !this.evaluationFilled && this.hasPermission && !this.interview.shared_with_approvers,
				popover: true,
				withText: true,
				type: 'btn-primary',
			},
			{
				key: INTERVIEWS_ACTION.REJECT,
				label: 'talent_acquisition.reject',
				icon: 'ri-close-circle-fill',
				color: 'text-danger',
				disabled: false,
				conditions: this.getAcceptRejectConditions(),
			},
			{
				key: INTERVIEWS_ACTION.ACCEPT,
				label: 'talent_acquisition.accept',
				icon: 'ri-checkbox-circle-fill',
				color: 'text-success',
				disabled: false,
				conditions: this.getAcceptRejectConditions(),
			},
		];
		this.interviewActions = this.interviewActions.filter((action: { conditions: boolean }) => action.conditions);
	}
	performAction(key: string): void {
		switch (key) {
			case INTERVIEWS_ACTION.CV:
				this.getCv();
				break;
			case INTERVIEWS_ACTION.TEAM_FEEDS:
				this.talentAcquisitionService.openTeamFeedsModal(this.interview.job_application._id);
				break;
			case INTERVIEWS_ACTION.VIEW_EVALUATION_FORM:
				this.viewEvaluation();
				break;
			case INTERVIEWS_ACTION.VIEW_JOB_DETAILS:
				this.redirectToJobDetails();
				break;
			case INTERVIEWS_ACTION.SET_UPDATE_REMINDER:
				this.openReminderFormModal(this.interview, this.interview.reminder);
				break;
			case INTERVIEWS_ACTION.REJECT:
				this.acceptReject(EVALUATION_APPROVAL_STATUS.REJECTED);
				break;
			case INTERVIEWS_ACTION.ACCEPT:
				this.acceptReject(EVALUATION_APPROVAL_STATUS.ACCEPTED);
				break;
			case INTERVIEWS_ACTION.FILL_EVALUATION:
				this.openEvaluationFormModal();
				break;
			default:
				break;
		}
	}
	formatSlotTime(time: Date, duration: number, timezone: string): string {
		const startTime = this.datePipe.transform(time, 'h:mm a', 'GMT' + this.timeZoneOffset);
		const endTimeDateObj = new Date(time);
		endTimeDateObj.setMinutes(endTimeDateObj.getMinutes() + duration);
		const endTime = this.datePipe.transform(endTimeDateObj, 'h:mm a', 'GMT' + this.timeZoneOffset);
		const date = this.datePipe.transform(endTimeDateObj, 'd MMMM, y', 'GMT' + this.timeZoneOffset);
		const dayOfWeek = this.translate.instant(DAYS_OF_WEEK[endTimeDateObj.getDay()]);
		const atKeyWord = this.translate.instant('others.at');
		let slotStr = '';
		if (startTime && endTime && date) {
			slotStr = `${dayOfWeek} ${date} ${atKeyWord} ${startTime}  (${timezone})`;
		}

		return slotStr;
	}

	getInterviewTime(): void {
		this.interviewDate = new Date(this.interview.details.time);
		const now = new Date();
		this.evaluationFilled = this.checkIfCurrentUserFilledEvaluation();
		const canInterviewerCheckEvaluation =
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.interview.interviewers.some(interviewer => {
				return (
					interviewer.interviewer?._id === this.currentUserService.getUserData().user._id &&
					!interviewer?.listener
				);
			});
		if (
			(this.websiteSettings.can_fill_evaluation_before_time || this.interviewDate < now) &&
			!this.evaluationFilled &&
			canInterviewerCheckEvaluation
		) {
			// if interview time passed and evaluation form not filled allow filling evaluation form
			this.canFillEvaluation = true;
		}

		const differenceInMSeconds = getDifferenceInMS(this.interviewDate, now);
		// if interview time hasn't passed yet set number of days until interview
		this.daysUntilInterview =
			this.interviewDate >= now && differenceInMSeconds > this.msPerDay
				? getDifferenceInDays(this.interviewDate, now)
				: 0;
		this.loadInterviewActions();
		this.interviewTimeStr = this.formatSlotTime(
			this.interview.details.time,
			this.interview.details.duration,
			this.translateTimeZone(this.interview.details.timezone),
		);
	}

	checkIfCurrentUserFilledEvaluation(): boolean {
		const currentUserId = this.currentUserService.getUserData().user._id;
		this.currentEvaluation = this.interview?.evaluation?.find((evaluation: Evaluation) => {
			return evaluation?.by?._id === currentUserId;
		});
		if (this.currentEvaluation) {
			this.evaluator = this.fullNamePipe.transform(
				this.interview.evaluation.find(evaluator => evaluator.by?._id === currentUserId)?.by as any,
			);
			this.evaluationForm = this.currentEvaluation.evaluation_form;
			return this.currentEvaluation.submitted;
		}
		return false;
	}

	openEvaluationFormModal(formValue?: any, score?: number, evaluationForm?: EvaluationFormGetModel): void {
		if (!evaluationForm) {
			if (this.currentEvaluation && !this.currentEvaluation.submitted) {
				this.viewEvaluationForm(this.evaluationForm);
			} else {
				if (this.websiteSettings.multi_employer_enabled ? !this.isSiteEmployer : !this.isSuperAdmin) {
					// If not super admin find the corresponded form
					const interviewer = this.interview.interviewers.find(
						interviewerObject =>
							interviewerObject.interviewer._id === this.currentUserService.getUserData().user._id,
					);
					if (interviewer?.evaluation_form) {
						this.loadEvaluationFormDetails(interviewer.evaluation_form._id);
					}
				} else {
					const availableEvaluationForms: { [key: string]: Option } = {};
					this.interview.interviewers.forEach((interviewer: Interviewer) => {
						// In case if the interviewer is listener
						if (interviewer.evaluation_form) {
							availableEvaluationForms[interviewer.evaluation_form._id] = {
								_id: interviewer.evaluation_form._id,
								option: interviewer.evaluation_form.name,
							};
						}
					});
					// If super admin show list of available forms. Note : the First evaluation form is for non listener interviewer
					const firstEvaluationForm = this.interview.interviewers?.find(
						interviewer => !interviewer?.listener,
					);
					if (Object.keys(availableEvaluationForms).length === 1 && firstEvaluationForm?.evaluation_form) {
						this.loadEvaluationFormDetails(firstEvaluationForm.evaluation_form._id);
					} else {
						const modal = this.modalService.open(ModalComponent, { centered: true });
						modal.componentInstance.header = this.translateService.instant(
							'interview.select_evaluation_form',
						);
						modal.componentInstance.body = `<h5 class="mb-4">${this.translateService.instant(
							'interview.multipe_forms_found_please_select',
						)}</h5>`;
						modal.componentInstance.type = MODAL_TYPES.FORM;
						modal.componentInstance.confirmationType = 'submit';

						modal.componentInstance.inputs = [
							{
								key: 'evaluationFormId',
								label: 'talent_acquisition.evaluation_form',
								type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
								options: Object.values(availableEvaluationForms),
								validations: {
									exists: true,
								},
							},
						];
						modal.result
							.then((result: { evaluationFormId: string }) => {
								this.loadEvaluationFormDetails(result.evaluationFormId);
							})
							.catch(() => {});
					}
				}
			}
		} else {
			this.viewEvaluationFormContent(evaluationForm, formValue, score);
		}
	}

	loadEvaluationFormDetails(evaluationFormId: string): void {
		this.evaluationFormService.getItem(evaluationFormId).subscribe(data => {
			this.viewEvaluationFormContent(data);
		});
	}

	viewEvaluationFormContent(evaluationForm: EvaluationFormGetModel, formValue?: any, score?: number): void {
		const form: FormGroup = new FormGroup({});
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
		});
		modal.componentInstance.categories = evaluationForm?.categories;
		modal.componentInstance.markingCriteria = evaluationForm?.evaluation_marking_criteria;
		modal.componentInstance.recommendationOptions = evaluationForm?.recommendation_options;
		modal.componentInstance.form = form;
		modal.componentInstance.candidateName = `${this.interview.job_application.jobseeker.first_name} ${this.interview.job_application.jobseeker.last_name}`;
		modal.componentInstance.candidate_reference_no = `${this.interview.job_application.jobseeker.job_seeker_sequential_id}`;
		modal.componentInstance.jobseeker = this.interview.job_application.jobseeker;
		modal.componentInstance.layoutVariables = {
			full_name:
				this.interview.job_application.jobseeker.first_name +
				' ' +
				this.interview.job_application.jobseeker.last_name,
			position: this.interview.job_application.job_post.basic_details.title,
		};
		modal.componentInstance.isPreview = !!this.currentEvaluation?.submitted;
		modal.componentInstance.content = this.evaluationFormLayoutContent;
		modal.componentInstance.evaluationFormName = evaluationForm?.name;
		modal.componentInstance.interviewId = this.interview._id;
		modal.componentInstance.showComment = !!evaluationForm?.show_comment;
		modal.componentInstance.interviewers = this.interview.interviewers;
		modal.componentInstance.isApproverView = this.isApproverView;
		modal.componentInstance.interview = this.interview;

		if (formValue) {
			modal.componentInstance.formValue = formValue;
		}
		if (score) {
			modal.componentInstance.disableForm = !!this.currentEvaluation?.submitted;
			modal.componentInstance.totalScore = (score / 100.0) * this.scoreFullMark; // convert the score to out of 5
		}
		modal.result
			.then(
				() => {
					this.evaluationFormActionSubmitted.emit();
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	viewEvaluation(): void {
		if ((this.currentApprover || this.isSuperAdmin) && this.interview.shared_with_approvers) {
			const modalReference = this.modalService.open(EvaluationResultsModalComponent, {
				size: 'xl',
				centered: true,
				scrollable: true,
				windowClass: 'modal-dialog-scrollable',
			});
			modalReference.componentInstance.showApprovers = true;
			modalReference.componentInstance.interview = this.interview;
			modalReference.componentInstance.interviewers = this.interview.interviewers;
			modalReference.componentInstance.evaluationResults = this.interview.evaluation;
			modalReference.componentInstance.application = this.interview.job_application;
			modalReference.componentInstance.canRequestRefillEvaluations =
				this.canRequestRefillEvaluations &&
				(this.currentApprover?.status === EVALUATION_APPROVAL_STATUS.PENDING || this.isSuperAdmin);
			modalReference.result.then(
				({ interviewers, refill_reason }: { interviewers: string[]; refill_reason: string }) => {
					this.evaluationFormService
						.refillEvaluationForms({
							interviewId: this.interview._id,
							interviewers,
							refill_reason,
						})
						.subscribe(() => {
							this.toastService.show(
								this.translateService.instant('talent_acquisition.refill_evaluation_requested'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.evaluationFormActionSubmitted.emit();
						});
				},
			);
		} else {
			this.viewEvaluationForm(this.evaluationForm);
		}
	}

	viewEvaluationForm(evaluationForm: EvaluationFormGetModel | undefined): void {
		if (evaluationForm) {
			const formValue: any = {
				general_comments: evaluationForm.comment || '',
				recommendation_options: evaluationForm.recommendation_options || [],
				interviewer_information: evaluationForm.interviewer_information,
			};
			evaluationForm.categories.forEach(category => {
				formValue[category._id] = {};
				formValue[category._id][category._id + 'Comments'] = category.comment || '';
				category.criteria.forEach(criterion => {
					formValue[category._id][criterion._id] = criterion.value;
					formValue[category._id][criterion._id + 'skip'] = this.websiteSettings
						.allow_skip_evaluation_question
						? !!criterion?.not_calculated
						: false;
				});
			});
			this.openEvaluationFormModal(formValue, this.currentEvaluation?.score, evaluationForm);
		}
	}

	checkPermissions(): void {
		this.hasPermission =
			(this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) &&
				!!this.interview.interviewers.find(
					interviewer =>
						interviewer?.interviewer?._id === this.currentUserService.getUserData().user?._id &&
						!interviewer.listener,
				)) ||
			this.isSuperAdmin ||
			this.isSiteEmployer;
		this.hasShowProfilePermission = this.currentUserService.hasPermission(ADMIN_ROLES.INTERVIEW_SHOW_PROFILE);
		this.hasTeamFeedsPermission = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_TEAM_FEEDS);
	}

	checkApproval(): void {
		this.currentApprover = this.interview.approvers?.find(approver =>
			this.currentUserService.isCurrentUserOrOnBehalfUserExist({ targetUserId: approver.approver._id }),
		);
		const approvers = this.interview.approvers;
		this.canApprove =
			!approvers?.some(({ status }) => status === EVALUATION_APPROVAL_STATUS.REJECTED) &&
			approvers?.some(({ status }) => status === EVALUATION_APPROVAL_STATUS.PENDING);

		if (this.interview?.evaluation?.length) {
			this.allSubmitted =
				this.interview.evaluation.filter(
					evaluation =>
						evaluation.submitted &&
						this.isInterviewerSubmittedEvalution(this.interview.interviewers, evaluation),
				).length >= this.interview?.interviewers?.filter(interviewers => !interviewers.listener)?.length;
		}
	}

	isInterviewerSubmittedEvalution(interviewers: Interviewer[], evaluation: Evaluation): boolean {
		const evaluerId = evaluation.by?._id;
		return !!interviewers?.filter(interviewer => interviewer?.interviewer?._id === evaluerId).length;
	}

	redirectToJobDetails(): void {
		this.router.navigate(['/jobs/details/' + this.interview.job_application.job_post._id]);
	}

	acceptReject(status: number): void {
		this.interviewService
			.acceptRejectEvaluation({ interviewId: this.interview?._id || '', status })
			.subscribe(() => {
				this.evaluationFormActionSubmitted.emit();
			});
	}

	getCv(): void {
		let fileKey = '';
		const cvs = this.interview?.jobseeker?.cvs;
		const defaultCv = cvs.find(item => item.default);
		if (defaultCv) {
			fileKey = defaultCv?.file;
		} else if (cvs?.[0]) {
			fileKey = cvs[0]?.file;
		}

		if (!fileKey) {
			this.toastService.show(this.translateService.instant('talent_acquisition.no_cv_found_for_this_candidate'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		} else {
			viewFile(fileKey, this.route, this.router);
		}
	}

	calculateScore(): number | undefined {
		if (this.currentEvaluation && this.currentEvaluation.score) {
			return (this.currentEvaluation.score / 100.0) * this.scoreFullMark;
		}
		return undefined;
	}

	openReminderFormModal(interview: InterviewGETModel, reminderInfo?: string): void {
		const modal = this.modalService.open(ReminderFormModalComponent);
		modal.componentInstance.reminderCategory = REMINDERS_CATEGORY.INTERVIEW;
		modal.componentInstance.categoryReminderItemObjectId = interview._id;
		modal.componentInstance.reminderId = reminderInfo;
		modal.result.then((result: Reminder) => (this.interview.reminder = result._id));
	}

	redirectToProfile(): void {
		this.router.navigate([
			'admin/talent-acquisition/candidate-search/profile/' + this.interview.job_application.jobseeker._id,
		]);
	}

	checkIfMeetingTypeExists(meeting?: string): void {
		this.currentMeetingLinkType = this.MEETING_LINK_TYPES.findIndex(meet => {
			return meet.value === meeting;
		});
	}

	translateTimeZone(timeZone: string | undefined) {
		return this.translate.instant(`interview.timezone.${timeZone}`);
	}

	suggestDates(): void {
		const modalReference = this.modalService.open(SelectSuggestedDatesComponent, {});
		modalReference.componentInstance.submitClicked.subscribe((suggested_dates: InterviewerSuggestedDate[]) => {
			modalReference.componentInstance.isLoading = true;
			this.talentAcquisitionService
				.saveSuggestedDates({ application: this.interview.job_application._id, suggested_dates })
				.subscribe(
					() => {
						modalReference.componentInstance.isLoading = false;
						this.suggestDatesSubmitted.emit();
						this.toastService.show(
							this.translateService.instant('talent_acquisition.suggested_dates_request_message'),
							{
								classname: 'bg-success text-light',
							},
						);
						modalReference.componentInstance.close();
					},
					() => {
						modalReference.componentInstance.isLoading = false;
					},
				);
		});
	}

	openRefillReasonModal(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.header = 'talent_acquisition.refill_reason';
		modalReference.componentInstance.body = this.refillReason;
	}

	formatExtraFieldValues(): void {
		this.extraFieldsService.parseValues(this.interview.additional_information);
	}

	viewAdditionalInformation(): void {
		if (this.interview.additional_information) {
			this.extraFieldsService.openExtraFieldValuesModal(
				this.interview.additional_information,
				'talent_acquisition.additional_information',
			);
		}
	}

	getAcceptRejectConditions(): boolean {
		return !!(
			(this.isSuperAdmin || this?.currentApprover?.status === EVALUATION_APPROVAL_STATUS.PENDING) &&
			this.allSubmitted &&
			this.interview.shared_with_approvers &&
			this.canApprove
		);
	}
}
