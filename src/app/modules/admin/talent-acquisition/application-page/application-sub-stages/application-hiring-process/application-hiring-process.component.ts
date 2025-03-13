import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, CurrentStage } from '@shared/models/applicant';
import { InterviewGETModel, Slot } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { combineLatest, Observable, Subscription } from 'rxjs';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { Evaluation } from '@shared/models/evaluation.model';
import { CheckListItem, Stage, StageAction, WeightedFormField } from '@shared/models/stages.model';
import { PermissionsService } from '../../../services/permissions.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ChecklistActionService } from './checklist-with-upload-action-form/checklist-action.service';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { DynamicDocumentService } from 'src/app/modules/admin/dynamic-document/dynamic-document.service';
import { DynamicDocument } from '@shared/models/dynamic-document.model';
import { getInterviewPayloadSlots } from '@shared/utilities/interview-utils';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ActionCategory } from '@shared/models/stages.model';
import { AssessmentsService } from 'src/app/modules/admin/assessment-builder/services/assessments.service';
import { MoveToUnsuccessfulModalComponent } from './move-to-unsuccessful-modal/move-to-unsuccessful-modal.component';
import { AddSurveyModalComponent } from '../../../../survey-builder/add-survey-modal/add-survey-modal.component';
import { MoveCandidateToNextStageModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/move-candidate-to-next-stage-modal/move-candidate-to-next-stage-modal.component';
import { AssessmentSubmission } from '@shared/models/assessment.model';
import {
	convertTo12HFormat,
	dateToTimeZoneUTC,
	generateDateObject,
	hoursMinutesSeconds,
	yearMonthDay,
} from '@shared/utilities/dates';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { MoveCandidateToPreviousStageModalComponent } from '@v2/applicant-v2/applicant-actions/components/action-modals/move-candidate-to-previous-stage-modal/move-candidate-to-previous-stage-modal.component';
import { EVALUATION_APPROVAL_STATUS, INACTIVE_INVIEWS_ACCOUNT } from '@shared/constants/general';
import { DYNAMIC_DOCUMENT, TIME_PICKER_KEYS, VISA_MANAGEMENT } from '@shared/constants/inputs';
import { CALENDAR_AVAILABILITY } from '@shared/constants/users';
import {
	INTERVIEW_CHANNEL,
	INTERVIEW_TIME_TYPE,
	MEETING_LINK_SOURCE,
	MEETING_LINK_TYPES,
	STAGE_ACTIONS,
	STAGE_ORDER,
	SUBMISSION_STATUS,
} from '@shared/constants/stages';
import { InterviewService } from '../../../services/interview.service';
import { UserSchedule, UserScheduleStatus } from '@shared/models/user.model';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { InterviewerAvailabilityModalComponent } from './interview-action-form/interviewer-availability-modal/interviewer-availability-modal.component';
import { InterviewersCalendarViewModalComponent } from './interview-action-form/interviewers-calendar-view-modal/interviewers-calendar-view-modal.component';
import { ChecklistItemService } from './checklist-with-upload-action-form/checklist-item/checklist-item.service';
import { InviewsService } from '@v2/inviews/services/inviews.service';
import {
	InviewsInterviewResult,
	InviewsInvitation,
	InviewsJobDetails,
	InviewsSubscription,
	InvitationBody,
	inviewsInvitationStatus,
} from '@shared/models/inviews.model';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { INVIEWS_INVITATION_STATUS } from '@shared/constants/inviews';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { DynamicInput, SelectedDates } from '@shared/models/dynamic-input.model';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
@Component({
	selector: 'hyr-application-hiring-process',
	templateUrl: './application-hiring-process.component.html',
	styleUrls: ['./application-hiring-process.component.scss'],
})
export class ApplicationHiringProcessComponent implements OnInit, OnChanges, OnDestroy {
	@Input() applicationId = '';
	@Input() stageToView: Stage | undefined;
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() stages: Stage[] = [];
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	@Output() documentUpdated: EventEmitter<any> = new EventEmitter();
	@Output() offerUpdated: EventEmitter<any> = new EventEmitter();
	@ViewChild('unsuccessfulModal') unsuccessfulModal: any;
	nextStage: Stage | null = null;
	previousStage: Stage | null = null;
	ACTIONS = STAGE_ACTIONS;
	checklistValues!: ChecklistResponse[];
	currentStage!: Stage;
	interviewActionFromEditMode = false;
	interviewFormSubmitted = false;
	hasActiveInterview = false;
	interviewForm: FormGroup = new FormGroup({});
	selectedDates: SelectedDates = {};
	evaluationResults: Evaluation[] = [];
	unsuccessfulStage: Stage | undefined;
	successfulStage: Stage | undefined;
	activeInterview: InterviewGETModel | undefined;
	interviewsHistory: InterviewGETModel[] = [];
	addSurveyClicked = 0;
	unsuccessfulModalConfigInput = {
		labels: {
			modalTitle: '',
			textAreaLabel: 'talent_acquisition.reason_v2',
			confirmButtonLabel: 'talent_acquisition.move',
			cancelButtonLabel: 'talent_acquisition.cancel',
		},
		validation: {
			required: true,
			max: 255,
		},
	};
	editableMode = true;
	isInterviewActionVisible = false;
	isChecklistWithUploadActionVisible = false;
	isOfferCycleActionVisible = false;
	isBoardingListActionVisible = false;
	isProfileApprovalActionVisible = false;
	isStagesActionsMessageVisible = false;
	isInviewsActionVisible = false;
	isInviewsLoading = true;
	interviewSlot!: InterviewGETModel;
	websiteSettings!: WebsiteSettings;
	inviteBtnDisabled = false;
	offerReadyAndApproved = false;
	isLoading = false;
	requiredItems: CheckListItem[] = [];
	isAssessmentActionVisible = false;
	assessmentEditMode = false;
	hasActiveAssessment = false;
	assessmentForm: FormGroup = new FormGroup({});
	activeAssessment?: AssessmentSubmission;
	SUBMISSION_STATUS = SUBMISSION_STATUS;
	canShareInterview = false;
	cuurentLanguage = '';
	inviewsInvitationStatus: inviewsInvitationStatus = { status: '' };
	inviewsJobDetails: InviewsJobDetails | undefined = { name: '' };
	inviewsInterviewResult: InviewsInterviewResult | undefined;
	inviewsSubscription: InviewsSubscription | undefined;
	currentInviewsInvitation: InviewsInvitation | undefined;
	isInviewsInActive = true;
	canDoActionOnJobApplication = false;
	isSuperAdmin = false;
	isSiteEmployer = false;
	isRefillEvaluationsEnabled = false;
	isLoadingActiveInterview = false;
	isCanShowAddSurveysButton = false;
	interviewAdditionalInputs: DynamicInput[] = [];
	canShareWithApprovers = false;
	weightedActionFormData: WeightedFormField[] = [];
	isWeightedFormActionVisible = false;
	getWeightedFormSubscription: Subscription = new Subscription();

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private permissionsService: PermissionsService,
		private processFilterService: ProcessFiltersService,
		private checklistActionService: ChecklistActionService,
		private dynamicDocumentService: DynamicDocumentService,
		private websiteSettingsService: WebsiteSettingsService,
		private assessmentService: AssessmentsService,
		private modal: NgbActiveModal,
		private interviewService: InterviewService,
		private usersService: UsersService,
		private checklistItemService: ChecklistItemService,
		private ref: ChangeDetectorRef,
		private inviewsService: InviewsService,
		private router: Router,
		private extraFieldsService: ExtraFieldsService,
	) {}

	loadChecklistValues(): void {
		const isChecklistWithUploadAction = this.currentStage.actions?.some(
			action => action.name === this.ACTIONS.CHECKLIST_WITH_UPLOAD,
		);
		if (isChecklistWithUploadAction) {
			this.checklistActionService
				.getChecklistValues(this.application._id, this?.currentStage?._id || '')
				.subscribe((responseList: ChecklistResponse[]) => {
					this.checklistValues = responseList;
					this.ref.detectChanges();
				});
		}
	}

	ngOnInit(): void {
		this.cuurentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		if (this.application) {
			this.nextStage = this.getNextStage(this.application, this.stages);
			this.previousStage = this.getPreviousStage(this.application, this.stages);
			const currentStage = this.getCurrentStage(this.application);
			if (currentStage) {
				this.currentStage = currentStage;
				this.stageToView = currentStage;
			}
			this.setRequiredItems();
		}
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.setUpStageData();
		if (this.application._id && this.currentStage._id) {
			this.loadChecklistValues();
		}
		this.initRoles();
		if ((this.application.interview_slot as Slot)?.stage === this.application.current_stage.stage._id) {
			this.hasActiveInterview = true;
		}
	}

	initRoles() {
		this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
	}

	getInterviewSlotDetails(): void {
		if (this.application?.interview_slot) {
			const interviewSlotId: string = (this.application.interview_slot as Slot)?._id
				? (this.application.interview_slot as Slot)?._id
				: (this.application.interview_slot as string);
			this.talentAcquisitionService.findInterviewSlotsDetails(interviewSlotId, {}).subscribe(data => {
				if (!data.docs?.length) {
					return;
				}
				this.interviewSlot = data.docs[0];
			});
		} else {
			this.hasActiveInterview = false;
		}
	}

	setRequiredItems(): void {
		this.requiredItems = [];
		this.currentStage?.categories?.forEach(category => {
			category?.check_list?.forEach(checklist => {
				if (
					checklist.required_field &&
					this.checklistItemService.showChecklistItem(checklist, this.jobPost, this.application)
				) {
					this.requiredItems.push(checklist);
				}
			});
		});
	}

	viewStageChange(): void {
		this.isInterviewActionVisible = false;
		this.isOfferCycleActionVisible = false;
		this.isChecklistWithUploadActionVisible = false;
		this.isBoardingListActionVisible = false;
		this.isProfileApprovalActionVisible = false;
		this.isAssessmentActionVisible = false;
		this.isStagesActionsMessageVisible = false;
		this.isInviewsActionVisible = false;
		this.isWeightedFormActionVisible = false;
		const currentStage = this.application.current_stage.stage;
		if (this.stageToView) {
			this.currentStage = this.stageToView;
			if (
				this.stageToView.order <
					(this.jobPost.stages_clone.find(stage => stage._id === currentStage._id)?.order || 0) &&
				this.stageToView._id !== currentStage._id
			) {
				this.talentAcquisitionService.propagatestageToViewObservable(this.stageToView);
				this.editableMode = false;
			} else {
				this.editableMode = true;
			}
			this.setUpStageData();
		}
	}

	setUpStageData(): void {
		this.isLoading = false;
		this.isInterviewActionVisible = false;
		this.isOfferCycleActionVisible = false;
		this.isChecklistWithUploadActionVisible = false;
		this.isBoardingListActionVisible = false;
		this.isProfileApprovalActionVisible = false;
		this.isAssessmentActionVisible = false;
		this.isStagesActionsMessageVisible = false;
		this.isInviewsActionVisible = false;
		// Reset interview form
		this.resetInterviewToDefault();

		if (this.application) {
			this.unsuccessfulStage = this.stages.find(stage => stage.order === STAGE_ORDER.UNSUCCESSFUL);
			this.successfulStage = this.stages.find(stage => stage.order === STAGE_ORDER.SUCCESSFUL);
			this.nextStage = this.getNextStage(this.application, this.stages);
			this.previousStage = this.getPreviousStage(this.application, this.stages);
			this.unsuccessfulModalConfigInput.labels.modalTitle = this.translateService.instant(
				'talent_acquisition.move_to_stage',
				{ stage: this.unsuccessfulStage?.name },
			);
			let stageToViewId = this.stageToView?._id;
			if (!stageToViewId) {
				stageToViewId = this.application.current_stage.stage._id;
			}
			this.isStagesActionsMessageVisible = this.stageToView
				? !this.stageToView?.actions?.length &&
				  this.stageToView?.order !== STAGE_ORDER.SUCCESSFUL &&
				  this.stageToView?.order !== STAGE_ORDER.UNSUCCESSFUL &&
				  this.stageToView?.order !== STAGE_ORDER.JUNK
				: !this.application?.current_stage?.actions?.length &&
				  this.application?.current_stage?.stage?.order !== STAGE_ORDER.SUCCESSFUL &&
				  this.application?.current_stage?.stage?.order !== STAGE_ORDER.UNSUCCESSFUL &&
				  this.application?.current_stage?.stage?.order !== STAGE_ORDER.JUNK;

			if (
				this.checkActionVisible(STAGE_ACTIONS.INTERVIEW, this.application.current_stage) ||
				this.stageToView?.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.INTERVIEW)
			) {
				this.isInterviewActionVisible = true;
				this.getInterviewSlotDetails();
				this.loadInterviewExtraFields();
				// load the active interview and its evaluation results
				this.loadActiveInterviewAndEvaluationResults(
					this.application._id,
					this.editableMode ? this.application.current_stage.stage._id : stageToViewId,
				);
			} else if (
				this.checkActionVisible(STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD, this.application.current_stage) ||
				this.stageToView?.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD)
			) {
				this.isChecklistWithUploadActionVisible = true;
			} else if (
				this.checkActionVisible(STAGE_ACTIONS.OFFER_CYCLE, this.application.current_stage) ||
				this.stageToView?.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.OFFER_CYCLE)
			) {
				this.isOfferCycleActionVisible = true;
			} else if (
				this.checkActionVisible(STAGE_ACTIONS.BOARDING_LIST, this.application.current_stage) ||
				this.stageToView?.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.BOARDING_LIST)
			) {
				this.isBoardingListActionVisible = true;
			} else if (
				this.checkActionVisible(STAGE_ACTIONS.PROFILE_APPROVAL, this.application.current_stage) ||
				this.stageToView?.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.PROFILE_APPROVAL)
			) {
				this.isProfileApprovalActionVisible = true;
			} else if (
				this.checkActionVisible(STAGE_ACTIONS.ASSESSMENT, this.application.current_stage) ||
				this.stageToView?.actions?.find((act: StageAction) => act.name === STAGE_ACTIONS.ASSESSMENT)
			) {
				this.loadActiveAssessment(
					this.application._id,
					this.editableMode ? this.application.current_stage.stage._id : stageToViewId,
				);
			} else if (
				(this.checkActionVisible(STAGE_ACTIONS.INVIEWS, this.application.current_stage) ||
					this.stageToView?.actions?.find((action: StageAction) => action.name === STAGE_ACTIONS.INVIEWS)) &&
				this.websiteSettings?.inviews_settings?.enabled
			) {
				this.loadInviewsStatus();
			} else if (
				this.checkActionVisible(STAGE_ACTIONS.WEIGHTED_FORM, this.application.current_stage) ||
				this.stageToView?.actions?.find((action: StageAction) => action.name === STAGE_ACTIONS.WEIGHTED_FORM)
			) {
				this.isWeightedFormActionVisible = true;
				if (this.stageToView?._id) {
					this.loadWeightedActionForm({ applicationId: this.application._id, stageId: this.stageToView._id });
				}
			}
			this.setRequiredItems();
		}
	}
	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.stageToView?.currentValue) {
			this.viewStageChange();
		}
		if (simpleChanges.application?.currentValue) {
			this.setUpStageData();
		}
		this.isCanShowAddSurveysButton = this.canShowAddSurveysButton();
	}

	loadInviewsSubscription(): void {
		this.inviewsService.checkInviewsSubsicription().subscribe(
			data => {
				this.inviewsSubscription = data;
			},
			(error: HttpErrorResponse) => {
				if (error?.error?.message === INACTIVE_INVIEWS_ACCOUNT) {
					this.inviewsService.showInActiveToastMessage();
				}
			},
		);
	}

	loadActiveInterviewAndEvaluationResults(applicationId: string, stageId: string): void {
		this.isLoadingActiveInterview = true;
		this.talentAcquisitionService
			.getInterviews({ sort: 'created_at', limit: 100 }, applicationId, '', stageId)
			.subscribe(
				activeInterview => {
					const interviewsHistory = this.processFilterService.parseResponse({
						data: activeInterview,
						page: 1,
					}).responseData?.docs;
					if (interviewsHistory.length) {
						this.interviewsHistory = interviewsHistory;
						if (interviewsHistory?.[0]?.active) {
							this.activeInterview = interviewsHistory[0];
							this.canShareWithApprovers = this.validateCanShareWithApprovers();
							if (
								!this.websiteSettings.interview_evaluation_approval_enabled ||
								!this.activeInterview?.approvers?.length
							) {
								this.canShareInterview = false;
							} else {
								this.canShareInterview = this.isAllEvaluationsFilled();
							}
							this.talentAcquisitionService
								.getEvaluationResults(interviewsHistory[0]._id)
								.subscribe(data => {
									this.evaluationResults = data;
								});
						} else {
							this.activeInterview = undefined;
							this.evaluationResults = [];
						}
					} else {
						this.interviewsHistory = [];
						this.activeInterview = undefined;
						this.evaluationResults = [];
					}
					this.interviewActionFromEditMode = !interviewsHistory?.length || !interviewsHistory?.[0]?.active;
					this.isLoadingActiveInterview = false;
				},
				() => {
					this.isLoadingActiveInterview = false;
				},
			);
	}

	loadInterviewExtraFields(): void {
		this.extraFieldsService.getInputs(EXTRA_FIELD_GROUP.INTERVIEW_FORM).subscribe(extraFields => {
			this.interviewAdditionalInputs = extraFields;
		});
	}

	loadInviewsStatus(): void {
		this.isInviewsActionVisible = true;
		this.isInviewsLoading = true;
		this.inviewsSubscription = undefined;
		this.inviewsInvitationStatus = { status: '' };
		this.inviewsJobDetails = { name: '' };
		this.inviewsInterviewResult = undefined;
		this.currentInviewsInvitation = this.application.inviews_invitations?.find(invitation => {
			return invitation.inviews_job_post === this.application.current_stage.inviews_job;
		});
		this.loadInviewsSubscription();
		const currentInviewsStageInvitation = this.application.inviews_invitations?.find(inviews => {
			return inviews.stage_id === this.stageToView?._id;
		});
		const inviewsJobId =
			this.application.current_stage.stage._id === this.stageToView?._id
				? this.application.current_stage.inviews_job
				: currentInviewsStageInvitation
				? currentInviewsStageInvitation.inviews_job_post
				: '';
		if (inviewsJobId) {
			if (currentInviewsStageInvitation) {
				this.getInviewsStatus(currentInviewsStageInvitation);
			}
			this.loadInviewsJobDetails(inviewsJobId);
		} else {
			this.inviewsJobDetails = undefined;
			this.isInviewsLoading = false;
		}
	}

	loadInviewsJobDetails(inviewsJobId: string): void {
		this.inviewsService.getInviewsJobDetails({ inviewsJobId }).subscribe(result => {
			this.inviewsJobDetails = result;
			this.isInviewsLoading = false;
		});
	}

	getInviewsStatus({ invitation_id }: InviewsInvitation): void {
		this.inviewsService.getInviewsStatus(invitation_id).subscribe(
			status => {
				this.inviewsInvitationStatus = status;
				if (status.status === INVIEWS_INVITATION_STATUS.COMPLETED) {
					this.inviewsService.getInterviewResult({ invitationId: invitation_id }).subscribe(result => {
						this.inviewsInterviewResult = result;
						this.isInviewsLoading = false;
					});
				} else {
					this.isInviewsLoading = false;
				}
			},
			() => {
				this.isInviewsLoading = false;
			},
		);
	}

	withdrawInviewsInvitation(currentInviewsInvitation: InviewsInvitation | undefined): void {
		if (currentInviewsInvitation?.invitation_id) {
			this.isLoading = true;
			this.inviewsService.withdrawInvitation({ invitationId: currentInviewsInvitation.invitation_id }).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('inviews.withdrawed_invitation_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.refreshApplicant.emit();
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	sendInvitation(resendInvitation: boolean): void {
		this.isLoading = true;
		const jobSeeker = this.application?.jobseeker;
		const invitationBody: InvitationBody = {
			post_id: this.application?.current_stage?.inviews_job,
			job_application: this.application._id,
			stage_id: this.application.current_stage.stage._id,
			candidate: {
				email: jobSeeker?.email,
				first_name: jobSeeker?.first_name,
				last_name: jobSeeker?.last_name,
				job_title: this.jobPost?.basic_details?.title,
			},
		};
		if (!resendInvitation) {
			this.inviewsService.sendInvitation(invitationBody).subscribe(
				() => {
					this.toastService.show(this.translateService.instant('inviews.invitation_generated_successfully'), {
						classname: 'bg-success text-light',
					});
					this.refreshApplicant.emit();
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			if (this.currentInviewsInvitation?.invitation_id) {
				this.inviewsService
					.resendInvitation(this.currentInviewsInvitation?.invitation_id, invitationBody)
					.subscribe(
						() => {
							this.toastService.show(this.translateService.instant('inviews.re_invited_successfully'), {
								classname: 'bg-success text-light',
							});
							this.refreshApplicant.emit();
						},
						() => {
							this.isLoading = false;
						},
					);
			}
		}
	}

	downloadInviewsReport(): void {
		const currentIniewsStage = this.application.inviews_invitations.find(invitation => {
			return invitation.stage_id === this.stageToView?._id;
		});
		if (currentIniewsStage) {
			this.inviewsService.downloadInviewsReport(currentIniewsStage.invitation_id).subscribe(data => {
				const { first_name, last_name } = this.inviewsInterviewResult?.report_data?.candidate || {};
				const fileName = first_name
					? `${first_name} ${last_name}`
					: this.translateService.instant('inviews.candidate_report');
				downloadFileUsingBlob(fileName, data);
			});
		}
	}

	moveToUnsuccessful(reason: {
		reason?: string;
		caused_by: string;
		rejection_reason: string;
		notify_candidate: boolean;
	}): void {
		this.isLoading = true;
		this.talentAcquisitionService.rejectCandidate(this.application._id, reason).subscribe(
			_ => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.candidate_moved_to_next_stage_successfully_v1', {
						next_stage:
							this.unsuccessfulStage?.translations?.[this.cuurentLanguage]?.name ||
							this.unsuccessfulStage?.name,
					}),
					{
						classname: 'bg-success text-light',
					},
				);
				this.closeModal();
				this.router.navigate([], { queryParams: {} });
				this.refreshApplicant.emit({});
			},
			_ => {
				this.isLoading = false;
			},
		);
	}

	moveToThePreviousStage(): void {
		const modalReference = this.modalService.open(MoveCandidateToPreviousStageModalComponent, {
			size: 'md',
			centered: true,
		});
		modalReference.componentInstance.jobDetails = this.jobPost;
		modalReference.componentInstance.applicantData = this.application;
		modalReference.componentInstance.previousStage = this.previousStage;
		modalReference.result.then(
			() => {
				this.isLoading = true;
				this.talentAcquisitionService
					.backToStage(this.application._id, this.previousStage?._id as string)
					.subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant('talent_acquisition.candidate_moved_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.router.navigate([], { queryParams: {} });
							this.refreshApplicant.emit({});
						},
						() => {
							this.isLoading = false;
						},
					);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	moveToTheNextStage(): void {
		const modalReference = this.modalService.open(MoveCandidateToNextStageModalComponent, {
			size: 'md',
			centered: true,
		});
		modalReference.componentInstance.jobDetails = this.jobPost;
		modalReference.componentInstance.applicantData = this.application;
		modalReference.result.then(
			(result: {
				applicantDataId: string;
				nextStageId: string;
				notifyCandidate: boolean;
				htmlProfile: string;
			}) => {
				this.isLoading = true;
				this.talentAcquisitionService.moveToStage(result).subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('talent_acquisition.candidate_moved_successfully'),
							{
								classname: 'bg-success text-light',
							},
						);
						this.checkIfStageHasAnyDocuments();
					},
					() => {
						this.isLoading = false;
					},
				);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	checkIfStageHasAnyDocuments(): void {
		const hasSomeDynamicDocument = this.currentStage.categories?.some(category =>
			category.check_list?.some(checkList => checkList?.input_definition?.type === DYNAMIC_DOCUMENT),
		);
		if (hasSomeDynamicDocument) {
			this.isLoading = true;
			this.checklistActionService
				.getChecklistValues(this.application._id, this.currentStage?._id || '')
				.subscribe((responseList: ChecklistResponse[]) => {
					const observables: Observable<any>[] = [];
					// Check if the dynamic document has file upload (if there is file uploaded then its submitted no need for this)
					responseList.forEach((response: ChecklistResponse) => {
						if (
							response.actions?.length &&
							!response.actions[0]?.file &&
							response.actions[0].input_definition.type === DYNAMIC_DOCUMENT
						) {
							observables.push(this.updateCheckListItem(response));
						}
					});

					if (observables.length) {
						combineLatest(observables).subscribe(
							() => {
								// After submiting all unsubmitted docs move to the next stage
								this.submitMoveToStage();
							},
							_ => {
								this.submitMoveToStage();
							},
						);
					} else {
						this.submitMoveToStage();
					}
				});
		} else {
			this.submitMoveToStage();
		}
	}

	submitMoveToStage(): void {
		this.router.navigate([], { queryParams: {} });
		this.refreshApplicant.emit({});
		this.isLoading = false;
	}

	updateCheckListItem(response: ChecklistResponse): Observable<any> {
		return new Observable(subscribe => {
			this.dynamicDocumentService
				.prepareDynamicDocumentContent(
					response.actions[0].input_definition?.dynamic_document || '',
					this.application,
					response.actions[0].input_definition.answer,
					this.currentStage,
					response.hospital,
				)
				.subscribe((document: DynamicDocument) => {
					const updateChecklistItemPayload = {
						stage_id: this.currentStage._id,
						category_id: response.category._id,
						checklist_id: response.checklist._id,
						checked: false,
						file: '',
						input_definition: response.actions[0].input_definition,
						document_content: document.content,
						hospital: response.hospital,
					};
					this.checklistActionService
						.updateChecklistItemValue(this.application._id, updateChecklistItemPayload)
						.subscribe(
							res => {
								subscribe.next(res);
							},
							error => {
								subscribe.error(error);
							},
						);
				});
		});
	}

	getPreviousStage(application: Applicant, stages: Stage[]): Stage | null {
		const currentStageIndex = stages.findIndex((stage: Stage) => {
			return stage._id === application.current_stage.stage._id;
		});
		if (
			application.stages &&
			[STAGE_ORDER.JUNK, STAGE_ORDER.UNSUCCESSFUL].some(stage => stage === application.current_stage.stage.order)
		) {
			const previousStageIndex = stages.findIndex((stage: Stage) => {
				return stage._id === application?.stages?.[application.stages.length - 2].stage._id;
			});
			// If the current stage = scrap stage, then the previous stage is the revision stage
			if (application.current_stage.stage.order === STAGE_ORDER.JUNK && previousStageIndex !== -1) {
				return stages[previousStageIndex + 1];
			} else if (
				application.current_stage.stage.order === STAGE_ORDER.UNSUCCESSFUL &&
				previousStageIndex !== -1
			) {
				// If the current stage = unsuccessful stage, the previous stage is the stage from which the
				// application moved to the unsuccessful stage
				return stages[previousStageIndex];
			}
		}
		if (currentStageIndex > 0 && stages[currentStageIndex - 1]) {
			return stages[currentStageIndex - 1];
		}
		return null;
	}

	getNextStage(application: Applicant, stages: Stage[]): Stage | null {
		const currentStageIndex = stages.findIndex((stage: Stage) => {
			return stage._id === application.current_stage.stage._id;
		});
		if (currentStageIndex > -1 && stages[currentStageIndex + 1]) {
			return stages[currentStageIndex + 1];
		}
		return null;
	}

	checkActionVisible(action: string, currentStage: CurrentStage): boolean {
		// TODO: do not depend on fixed_name
		if (this.editableMode) {
			if (!!currentStage?.actions?.find((act: StageAction) => act.name === action)) {
				return (
					this.isCurrentUseAJobPostRecruiter() ||
					this.isCurrentUserAnAgencyWithInchargeChecklistItem() ||
					(action === STAGE_ACTIONS.PROFILE_APPROVAL &&
						this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key))
				);
			}
			return false;
		}
		return false;
	}

	getCurrentStage(application: Applicant): Stage | undefined {
		return application?.job_post.stages_clone?.find((stage: Stage) => {
			return stage._id === application?.current_stage.stage._id;
		});
	}

	enableInterviewEditMode(): void {
		this.interviewActionFromEditMode = true;
		this.interviewFormSubmitted = false;
		this.interviewForm.reset();
		this.interviewForm.enable();
		this.hasActiveInterview = false;
		this.selectedDates = {};
		this.hasActiveInterview = false;
	}

	inviteToInterview(): void {
		this.interviewFormSubmitted = true;
		this.interviewForm.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (!this.interviewForm.get('interviewDuration')?.value) {
			// if interviewDuration is not set do not allow submission
			return;
		}
		if (
			this.interviewForm.valid &&
			(this.interviewForm.value.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED ||
				Object.keys(this.selectedDates).length)
		) {
			const formValue = this.interviewForm.value;
			this.checkInterviewersAvailability().subscribe(() => {
				if (
					this.websiteSettings?.zoom_settings?.enabled &&
					formValue.meetingLinkType === MEETING_LINK_TYPES.ZOOM &&
					formValue.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED
				) {
					this.sendZoomRequest({ formValue });
				} else if (
					this.websiteSettings?.msteams_settings?.enabled &&
					formValue.meetingLinkType === MEETING_LINK_TYPES.MICROSOFT_TEAMS &&
					formValue.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED
				) {
					this.sendMsRequest({ formValue });
				} else if (
					this.websiteSettings?.webex_settings?.enabled &&
					formValue.meetingLinkType === MEETING_LINK_TYPES.WEBEX &&
					formValue.meetingLinkSource === MEETING_LINK_SOURCE.GENERATED
				) {
					this.sendWebexRequest({ formValue });
				} else if (
					this.isGoogleMeetEnabled({
						...formValue,
						isGoogleMeetSettingEnabled: this.websiteSettings?.google_meet_settings?.enabled,
					})
				) {
					this.sendGoogleMeetRequest({ formValue });
				} else {
					this.submitInviteInterview(formValue);
				}
			});
		}
	}

	sendWebexRequest({ formValue }: { formValue: any }): void {
		this.interviewService.sendWebexRequest(this.websiteSettings).subscribe(
			accessToken => {
				if (accessToken) {
					formValue.access_token = accessToken;
					this.submitInviteInterview(formValue);
				}
			},
			() => {
				this.inviteBtnDisabled = false;
			},
		);
	}

	sendMsRequest({ formValue }: { formValue: any }): void {
		this.interviewService.sendMsRequest(this.websiteSettings).subscribe(
			response => {
				if (response) {
					formValue.access_token = response.accessToken;
					this.submitInviteInterview(formValue);
				}
			},
			() => {
				this.inviteBtnDisabled = false;
			},
		);
	}

	sendZoomRequest({ formValue }: { formValue: any }): void {
		this.interviewService.sendZoomRequest(this.websiteSettings).subscribe((accessToken: string | undefined) => {
			if (accessToken) {
				formValue.access_token = accessToken;
				this.submitInviteInterview(formValue);
			}
		});
	}

	sendGoogleMeetRequest({ formValue }: { formValue: { [key: string]: string } }): void {
		const clientId = this.websiteSettings?.google_meet_settings?.required_fields?.client_id;
		this.interviewService.sendGoogleMeetRequest({ clientId }).subscribe((accessToken?: string) => {
			if (accessToken) {
				formValue.access_token = accessToken;
				this.submitInviteInterview(formValue);
			}
		});
	}

	checkInterviewersAvailability(): Observable<void> {
		this.inviteBtnDisabled = true;
		return new Observable(subscriber => {
			if (!this.websiteSettings.microsoft_settings?.enabled) {
				return subscriber.next();
			}
			const formValue = this.interviewForm.value;
			const body: UserSchedule = {
				duration:
					formValue.interviewDuration === 'custom' ? formValue.customDuration : formValue.interviewDuration,
				interviewers: formValue.interviewers,
				timezone: formValue.timeZone,
				interview_times: [],
			};
			if (formValue.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
				body.interview_times = [yearMonthDay(formValue.date) + 'T' + hoursMinutesSeconds(formValue.time)];
			} else {
				Object.keys(this.selectedDates).forEach(date => {
					if (this.selectedDates[date]) {
						this.selectedDates[date].slots.value.forEach((slotTime: { time: NgbTimeStruct }) => {
							body.interview_times.push(
								yearMonthDay(this.selectedDates[date]) + 'T' + hoursMinutesSeconds(slotTime.time),
							);
						});
					}
				});
			}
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
								this.inviteBtnDisabled = false;
								subscriber.next();
							})
							.catch(() => {
								this.inviteBtnDisabled = false;
								subscriber.error();
							});
					} else {
						this.inviteBtnDisabled = false;
						subscriber.next();
					}
				},
				() => {
					this.inviteBtnDisabled = false;
					subscriber.error();
				},
			);
		});
	}

	offerApproved(event: boolean): void {
		this.offerReadyAndApproved = event;
	}

	submitInviteInterview(formValue: any): void {
		const interviewers: { evaluation_form: string; interviewer: string; listener: boolean }[] = [];
		formValue.interviewers.forEach((interviewer: string) => {
			interviewers.push({
				interviewer,
				evaluation_form: formValue?.evaluationForms?.[`evaluationForm${interviewer}`],
				listener: !!formValue?.evaluationForms?.[`listener${interviewer}`],
			});
		});
		this.inviteBtnDisabled = true;
		this.talentAcquisitionService
			.inviteCandidate({
				job_application: this.application._id,
				type: formValue.interviewTimeType,
				interviewers,
				approvers: formValue.approvers,
				slots: getInterviewPayloadSlots(formValue, this.selectedDates),
				additional_information: this.extraFieldsService.formatPayloadToApi(
					formValue.additional_information,
					this.interviewAdditionalInputs,
				),
			})
			.subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.invitation_to_interview_sent'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.loadActiveInterviewAndEvaluationResults(
						this.application._id,
						this.application.current_stage.stage._id,
					);
					this.interviewActionFromEditMode = false;
					this.inviteBtnDisabled = false;
				},
				() => (this.inviteBtnDisabled = false),
			);
	}

	isCurrentUseAJobPostRecruiter(): boolean {
		return (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			// if there is no recruiters, allow any one
			!this.jobPost.basic_details.recruiters.length ||
			(this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
				(this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_RECRUITER_CAN_SEE_ALL_JOBS) ||
					!!this.jobPost.basic_details.recruiters.find(
						recruiter => recruiter._id === this.currentUserService.getUserData().user._id,
					)))
		);
	}

	getCheckListItems(): number {
		let checkListItemsLength = 0;
		let visaNeeded = true;
		if (this.currentStage?.categories) {
			this.currentStage.categories.forEach((category: ActionCategory) => {
				if (category?.check_list) {
					checkListItemsLength += category.check_list.length;
					const visaItemIndex = category.check_list.findIndex(
						item => item.input_definition?.type === VISA_MANAGEMENT,
					);
					if (visaItemIndex !== -1) {
						visaNeeded = this.checklistActionService.isVisaNeeded(
							this.application,
							category.check_list[visaItemIndex],
						);
					}
				}
			});
		}
		if (!visaNeeded) {
			checkListItemsLength--;
		}
		return checkListItemsLength;
	}

	checklistItemUpdated(): void {
		this.loadChecklistValues();
		this.canShowMoveToNextStageButton(this.application.current_stage);
	}

	requiredChecklistItemsReady(): boolean {
		return (
			!this.requiredItems.length ||
			this.requiredItems.every((checklist: CheckListItem) => {
				return this.checklistValues?.some(
					checklistValue =>
						checklistValue.checklist?._id === checklist?._id &&
						(checklistValue?.actions?.[0]?.input_definition?.answer || checklistValue?.actions?.[0]?.file),
				);
			})
		);
	}

	canShowMoveToPreviousStageButton(currentStage: CurrentStage): boolean {
		return (
			this.websiteSettings.allow_move_to_previous_stage &&
			currentStage.stage.order !== STAGE_ORDER.APPLIED &&
			currentStage.stage.order !== STAGE_ORDER.REVIEWED
		);
	}

	canShowMoveToNextStageButton(currentStage: CurrentStage): boolean {
		// if current stage is Unsuccessful OR Successful, then no need to show the button
		if (
			currentStage.stage.order === STAGE_ORDER.UNSUCCESSFUL ||
			currentStage.stage.order === STAGE_ORDER.SUCCESSFUL
		) {
			return false;
		}

		const requiredChecklistItemsReady = this.requiredChecklistItemsReady();

		// if in Checklist with upload stage, show move to next stage button only if the all checklist items is ready and confirmed
		// if in Offer stage, show move to next stage button only if the offer is accepted from the approvers and candidate
		if (
			(this.checklistValues &&
				requiredChecklistItemsReady &&
				this.checkActionVisible(this.ACTIONS.CHECKLIST_WITH_UPLOAD, this.application.current_stage) &&
				this.checklistActionService.checkIfCheckListWithUploadStageReady(this.checklistValues)) ||
			(this.checkActionVisible(this.ACTIONS.OFFER_CYCLE, this.application.current_stage) &&
				this.offerReadyAndApproved) ||
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			currentStage.stage.skippable ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_STAGES) ||
			!currentStage.actions.length
		) {
			return true;
		}

		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.PROFILE_APPROVAL)) {
			// if in shared stage, show move to next stage button only if the profile is accepted
			return this.application.shared[1] && this.application.shared[1].accepted;
		}
		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.INTERVIEW)) {
			if (
				this.websiteSettings.interview_evaluation_approval_enabled &&
				this.activeInterview?.shared_with_approvers &&
				this.activeInterview?.approvers?.length
			) {
				return (
					this.activeInterview &&
					this.evaluationResults &&
					!this.activeInterview.approvers.find(
						approver => approver.status !== EVALUATION_APPROVAL_STATUS.ACCEPTED,
					)
				);
			} else {
				return !!this.activeInterview && this.isAllEvaluationsFilled();
			}
		}

		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.ASSESSMENT)) {
			return this.activeAssessment?.status === SUBMISSION_STATUS.COMPLETED;
		}

		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.INVIEWS)) {
			return (
				this.currentUserService.isSuperAdmin() ||
				currentStage.stage.skippable ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_STAGES) ||
				!currentStage.actions.length
			);
		}

		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.WEIGHTED_FORM)) {
			return !!(this.application?.total_score ?? false);
		}

		return false;
	}

	isCurrentUserAnAgencyWithInchargeChecklistItem(): boolean {
		return this.permissionsService.isAllowedAction('share_to_agency', {
			applicationData: this.application,
			jobDetails: this.jobPost,
		});
	}

	openMoveToUnsuccessfulModal(): void {
		const modalReference = this.modalService.open(MoveToUnsuccessfulModalComponent, { centered: true });
		modalReference.componentInstance.enableNotifyCandidate = true;
		modalReference.componentInstance.stage = this.unsuccessfulStage;
		modalReference.componentInstance.notifyCandidateWebsiteSettings = this.websiteSettings.notify_candidate;
		modalReference.result.then(
			(rejectionReason: {
				reason?: string;
				caused_by: string;
				rejection_reason: string;
				notify_candidate: boolean;
			}) => {
				this.moveToUnsuccessful(rejectionReason);
			},
			() => {},
		);
	}

	openAddSurveyModal(): void {
		const modalReference = this.modalService.open(AddSurveyModalComponent, { centered: true });
		modalReference.componentInstance.application = this.application;
		modalReference.result.then(
			() => {},
			() => {
				this.addSurveyClicked = ++this.addSurveyClicked;
			},
		);
	}

	canShowAddSurveysButton(): boolean {
		return (
			this.currentStage._id === this.successfulStage?._id || this.currentStage._id === this.unsuccessfulStage?._id
		);
	}
	closeModal(): void {
		this.modal.dismiss();
		this.modalService.dismissAll();
	}

	loadActiveAssessment(applicationId: string, stageId: string): void {
		this.isAssessmentActionVisible = true;
		this.assessmentService
			.getSubmissions({ job_application: applicationId, stage: stageId, active: 'true' })
			.subscribe((submissions: AssessmentSubmission[]) => {
				if (submissions?.length) {
					this.assessmentEditMode = false;
					this.hasActiveAssessment = true;
					this.activeAssessment = submissions[0];
				} else {
					this.assessmentEditMode = true;
					this.hasActiveAssessment = false;
				}
			});
	}

	inviteToAssessment(): void {
		this.assessmentForm.markAllAsTouched();
		if (this.assessmentForm.valid) {
			const formValue = this.assessmentForm.value;
			const startTime = dateToTimeZoneUTC(
				Date.UTC(
					formValue.start_date.year,
					formValue.start_date.month - 1,
					formValue.start_date.day,
					formValue.start_time.hour,
					formValue.start_time.minute,
					0,
				),
				formValue.timezone,
			);
			const currentDate = new Date();
			if (
				formValue.start_date.year === currentDate.getFullYear() &&
				formValue.start_date.month - 1 === currentDate.getMonth() &&
				formValue.start_date.day === currentDate.getDate() &&
				(formValue.start_time.hour < currentDate.getHours() ||
					(formValue.start_time.hour === currentDate.getHours() &&
						formValue.start_time.minute < currentDate.getMinutes()))
			) {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.you_must_select_a_future_date_and_time'),
					{
						classname: 'bg-danger text-light',
					},
				);
				return;
			}
			const payload = {
				...formValue,
				job_application: this.application._id,
				start_time: startTime,
				stage: this.currentStage._id,
			};
			this.inviteBtnDisabled = true;
			this.assessmentService.inviteToAssessment(payload).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.invitation_to_assessment_sent'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.loadActiveAssessment(this.application._id, this.currentStage._id);
					this.inviteBtnDisabled = false;
				},
				() => {
					this.inviteBtnDisabled = false;
				},
			);
		}
	}

	enableAssessmentEditMode(): void {
		this.assessmentForm.reset();
		this.activeAssessment = undefined;
		this.assessmentEditMode = true;
	}

	canViewInviteAssessmentButton(): boolean {
		return (
			this.isAssessmentActionVisible &&
			((this.isAssessmentActionVisible && this.assessmentEditMode) ||
				(this.hasActiveAssessment &&
					[
						SUBMISSION_STATUS.PENDING,
						SUBMISSION_STATUS.REJECTED,
						SUBMISSION_STATUS.COMPLETED,
						SUBMISSION_STATUS.INCOMPLETE,
					].includes(this.activeAssessment?.status || '')))
		);
	}
	resetInterviewToDefault(): void {
		if (this.interviewForm.get('evaluationForms')) {
			this.interviewForm.removeControl('evaluationForms');
		}
		this.interviewForm.reset();
		this.canShareWithApprovers = false;
		const date = new Date();
		this.interviewForm?.get('interviewTimeType')?.setValue(INTERVIEW_TIME_TYPE.FIXED);
		this.interviewForm?.get('interviewChannel')?.setValue(INTERVIEW_CHANNEL.ONLINE);
		this.interviewForm?.get('date')?.setValue(generateDateObject(date));
		this.interviewForm?.get('time')?.patchValue({
			[TIME_PICKER_KEYS.HOUR]: date.getHours(),
			[TIME_PICKER_KEYS.MINUTE]: date.getMinutes(),
			[TIME_PICKER_KEYS.SECOND]: date.getSeconds(),
			[TIME_PICKER_KEYS.HOUR_IN_12H]: convertTo12HFormat(date.getHours()),
		});
	}

	shareWithApprovers(): void {
		if (this.activeInterview?._id && this.activeInterview?.approvers?.length) {
			this.talentAcquisitionService.shareInterviewWithApprovers(this.activeInterview?._id).subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.interview_shared_with_approvers'),
					{
						classname: 'bg-success text-light',
					},
				);
				this.refreshApplicant.emit({});
			});
		}
	}

	isAllEvaluationsFilled(): boolean {
		if (this.activeInterview?.evaluation?.length && this.activeInterview?.interviewers?.length) {
			return (
				this.activeInterview?.evaluation.filter(
					(evaluation: Evaluation) =>
						evaluation.submitted &&
						this.activeInterview?.interviewers.some(
							interviewer => interviewer.interviewer._id === evaluation.by?._id,
						),
				).length >= this.activeInterview?.interviewers?.filter(interviewer => !interviewer.listener)?.length
			);
		}
		return false;
	}

	acceptRejectRescheduleInterviewRequested(result: { accept: boolean; reason?: string }): void {
		this.isLoading = true;
		this.interviewService.acceptRejectRescheduleInterview(this.activeInterview?._id as string, result).subscribe(
			() => {
				if (result.accept) {
					this.activeInterview = undefined;
				}
				this.refreshApplicant.emit();
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	viewInterviewersCalendarClicked(interviewers: string[]): void {
		const modal = this.modalService.open(InterviewersCalendarViewModalComponent, {
			size: 'xl',
			centered: true,
		});
		modal.componentInstance.interviewers = interviewers;
	}

	validateCanShareWithApprovers(): boolean {
		return !!(
			this.canShareInterview &&
			this.isCurrentUseAJobPostRecruiter() &&
			this.editableMode &&
			this.isInterviewActionVisible &&
			!this.activeInterview?.shared_with_approvers &&
			this.activeInterview?.evaluation?.length &&
			this.canDoActionOnJobApplication
		);
	}

	isGoogleMeetEnabled({
		meetingLinkType,
		meetingLinkSource,
		isGoogleMeetSettingEnabled,
	}: {
		meetingLinkType: string;
		meetingLinkSource: string;
		isGoogleMeetSettingEnabled: boolean;
	}): boolean {
		return (
			isGoogleMeetSettingEnabled &&
			meetingLinkType === MEETING_LINK_TYPES.GOOGLE_MEET &&
			meetingLinkSource === MEETING_LINK_SOURCE.GENERATED
		);
	}

	loadWeightedActionForm({ applicationId, stageId }: { applicationId: string; stageId: string }): void {
		this.getWeightedFormSubscription = this.talentAcquisitionService
			.getWeightedActionFormItems({ applicationId, stageId })
			.subscribe((data: WeightedFormField[]) => {
				this.weightedActionFormData = data;
				this.ref?.detectChanges();
			});
	}

	ngOnDestroy(): void {
		this.getWeightedFormSubscription.unsubscribe();
	}
}
