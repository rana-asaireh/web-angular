import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import {
	STAGE_ACTIONS,
	FIXED_ROLES,
	INTERVIEW_TIME_TYPE,
	TOAST_DEFAULT_DELAY,
	INTERVIEW_DURATIONS_CUSTOM,
	INTERVIEW_CHANNEL,
	STAGE_ORDER,
	TIME_ZONES,
	DYNAMIC_DOCUMENT,
} from '@shared/constants';
import { Applicant, CurrentStage } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { combineLatest, Observable } from 'rxjs';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { SelectedDates } from './interview-action-form/interview-action-form.component';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { Stage, StageAction } from '@shared/models/stages.model';
import { PermissionsService } from '../../../services/permissions.service';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { Timezone } from '@shared/models/timezones.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { ChecklistActionService } from './checklist-with-upload-action-form/checklist-action.service';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { DynamicDocumentService } from 'src/app/modules/admin/dynamic-document/dynamic-document.service';
import { DynamicDocument } from '@shared/models/dynamic-document.model';
import { ADMIN_ROLES } from '@shared/constants';
import { ApplicationDetailService } from '../../../application-page/application-detail.service';
@Component({
	selector: 'hyr-application-hiring-process',
	templateUrl: './application-hiring-process.component.html',
	styleUrls: ['./application-hiring-process.component.scss'],
})
export class ApplicationHiringProcessComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() stages: Stage[] = [];
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	@ViewChild('unsuccessfulModal') unsuccessfulModal: any;
	nextStage: Stage | null = null;
	ACTIONS = STAGE_ACTIONS;
	checklistValues!: ChecklistResponse[];
	currentStage!: Stage;
	interviewActionFromEditMode = false;
	interviewFormSubmitted = false;
	interviewForm: FormGroup = new FormGroup({});
	selectedDates: SelectedDates = {};
	evaluationResults: EvaluationResult[] = [];
	unsuccessfulStage: Stage | undefined;
	activeInterview: InterviewGETModel | undefined;
	activeOffer: HiringOfferModel | undefined;
	unsuccessfulModalConfigInput = {
		labels: {
			modalTitle: '',
			textAreaLabel: 'talent_acquisition.reason',
			confirmButtonLabel: 'talent_acquisition.move',
			cancelButtonLabel: 'talent_acquisition.cancel',
		},
		validation: {
			required: true,
			max: 255,
		},
	};
	timezones: Timezone[] = [];

	constructor(
		private applicationDetailService: ApplicationDetailService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private permissionsService: PermissionsService,
		private processFilterService: ProcessFiltersService,
		private timezonesService: TimezonesService,
		private checklistActionService: ChecklistActionService,
		private dynamicDocumentService: DynamicDocumentService,
	) {}
	ngOnInit(): void {
		if (this.application) {
			this.nextStage = this.getNextStage(this.application, this.stages);
			const currentStage = this.getCurrentStage(this.application);
			if (currentStage) {
				this.currentStage = currentStage;
			}
		}
		if (this.application._id && this.currentStage._id) {
			this.loadChecklistValues();
		}
	}

	loadChecklistValues(): void {
		const isChecklistWithUploadAction = this.currentStage.actions?.some(
			action => action.name === this.ACTIONS.CHECKLIST_WITH_UPLOAD,
		);
		if (isChecklistWithUploadAction) {
			this.checklistActionService
				.getChecklistValues(this.application._id, this.currentStage?._id || '')
				.subscribe((responseList: ChecklistResponse[]) => {
					this.checklistValues = responseList;
				});
		}
	}
	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.application?.currentValue) {
			if (this.application) {
				this.unsuccessfulStage = this.stages.find(stage => stage.order === STAGE_ORDER.UNSUCCESSFUL);
				this.nextStage = this.getNextStage(this.application, this.stages);
				this.unsuccessfulModalConfigInput.labels.modalTitle = this.translateService.instant(
					'talent_acquisition.move_to_stage',
					{ stage: this.unsuccessfulStage?.name },
				);
				const currentStage = this.getCurrentStage(this.application);
				if (currentStage) {
					this.currentStage = currentStage;
				}
				if (this.isActionVisible(STAGE_ACTIONS.INTERVIEW, this.application.current_stage)) {
					// load the active interview and its evaluation results
					this.loadActiveInterviewAndEvaluationResults(
						this.application._id,
						this.application.current_stage.stage._id,
					);
				}

				if (
					this.isActionVisible(this.ACTIONS.INTERVIEW, this.application.current_stage) &&
					!this.timezones?.length
				) {
					this.loadTimeZones();
				}
			}
		}
		if (simpleChanges.application?.currentValue) {
			this.getApplicationOffers();
		}
	}

	loadInterviews(application: Applicant, page = 1): Observable<ElasticResponse> {
		return this.talentAcquisitionService.getInterviews({ page }, application._id);
	}

	loadActiveInterviewAndEvaluationResults(applicationId: string, stageId: string): void {
		this.talentAcquisitionService
			.getInterviews({ active_interview: 'active' }, applicationId, '', stageId)
			.subscribe(activeInterview => {
				const responseData = this.processFilterService.parseResponse({ data: activeInterview, page: 1 })
					.responseData;
				if (responseData.docs.length) {
					this.activeInterview = responseData.docs[0];
					this.talentAcquisitionService.getEvaluationResults(responseData.docs[0]._id).subscribe(data => {
						this.evaluationResults = data;
					});
				} else {
					this.evaluationResults = [];
				}
				this.interviewActionFromEditMode = !responseData.docs.length;
			});
	}

	moveToUnsuccessful(reason: string): void {
		this.talentAcquisitionService.rejectCandidate(this.application._id, reason).subscribe(_ => {
			this.toastService.show(
				this.translateService
					.instant('talent_acquisition.candidate_moved_to_next_stage_successfully')
					.replace('{next_stage}', this.unsuccessfulStage?.name),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.closeModal();
			this.refreshApplicant.emit({});
		});
	}

	moveToTheNextStage(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.header = this.translateService
			.instant('talent_acquisition.move_to_stage_confirmation_popup_header')
			.replace('{next_stage}', this.nextStage?.name);
		modalReference.componentInstance.body = this.translateService
			.instant('talent_acquisition.move_to_stage_confirmation_popup_body')
			.replace('{next_stage}', this.nextStage?.name);
		modalReference.result.then(
			() => {
				// Check if this stage has any dynamic document
				const hasSomeDynamicDocument = this.currentStage.categories?.some(category =>
					category.check_list?.some(checkList => checkList?.input_definition?.type === DYNAMIC_DOCUMENT),
				);
				if (hasSomeDynamicDocument) {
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
								combineLatest(observables).subscribe(() => {
									// After submiting all unsubmitted docs move to the next stage
									this.submitMoveToStage();
								});
							} else {
								this.submitMoveToStage();
							}
						});
				} else {
					this.submitMoveToStage();
				}
			},
			() => {},
		);
	}

	submitMoveToStage(): void {
		this.talentAcquisitionService.moveToStage(this.application._id, this.nextStage?._id || '').subscribe(() => {
			this.toastService.show(
				this.translateService
					.instant('talent_acquisition.candidate_moved_to_next_stage_successfully')
					.replace('{next_stage}', this.nextStage?.name),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
		});
	}

	updateCheckListItem(response: ChecklistResponse): Observable<any> {
		return new Observable(subscribe => {
			this.dynamicDocumentService
				.prepareDynamicDocumentContent(
					response.actions[0].input_definition?.dynamic_document || '',
					this.application,
					response.actions[0].input_definition.answer,
					this.currentStage,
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

	getNextStage(application: Applicant, stages: Stage[]): Stage | null {
		const currentStageIndex = stages.findIndex((stage: Stage) => {
			return stage._id === application.current_stage.stage._id;
		});
		if (currentStageIndex > -1 && stages[currentStageIndex + 1]) {
			return stages[currentStageIndex + 1];
		}
		return null;
	}

	isActionVisible(action: string, currentStage: CurrentStage): boolean {
		// TODO: do not depend on fixed_name
		if (
			!!currentStage?.stage?.actions?.find((act: StageAction) => act.name === action) ||
			currentStage.stage.fixed_name?.toLowerCase() === action.toLowerCase()
		) {
			return (
				this.isCurrentUseAJobPostRecruiter() ||
				this.isCurrentUserAnAgencyWithInchargeChecklistItem() ||
				(action === STAGE_ACTIONS.PROFILE_APPROVAL &&
					this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key))
			);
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
		this.selectedDates = {};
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
			this.talentAcquisitionService
				.inviteCandidate({
					job_application: this.application._id,
					type: formValue.interviewTimeType,
					interviewers: formValue.interviewers,
					slots: this.getInterviewPayloadSlots(formValue, this.selectedDates),
				})
				.subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.invitation_to_interview_sent'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.refreshApplicant.emit();
					this.interviewActionFromEditMode = false;
					this.loadActiveInterviewAndEvaluationResults(
						this.application._id,
						this.application.current_stage.stage._id,
					);
				});
		}
	}
	getInterviewPayloadSlots(formValue: any, selectedDates: SelectedDates): any {
		if (formValue.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
			formValue.time.second = 0;
			return [
				{
					type: formValue.interviewChannel,
					duration:
						formValue.interviewDuration === INTERVIEW_DURATIONS_CUSTOM
							? formValue.customDuration
							: formValue.interviewDuration,
					time: this.dateToTimeZoneUTC(
						Date.UTC(
							formValue.date.year,
							formValue.date.month - 1,
							formValue.date.day,
							formValue.time.hour,
							formValue.time.minute,
							formValue.time.second,
						),
						formValue.timeZone,
					),
					timezone: formValue.timeZone,
					online_meetings:
						formValue.interviewChannel === INTERVIEW_CHANNEL.ONLINE
							? [
									{
										link: formValue.interviewId,
										passcode: formValue.interviewPassCode || '',
										type: formValue.meetingLinkType,
									},
							  ]
							: [],
					evaluation_form: formValue.evaluationForms,
					address: formValue.locationDropdown,
				},
			];
		} else {
			const slotsArray: any[] = [];
			Object.keys(selectedDates).forEach(selectedDateString => {
				if (selectedDates[selectedDateString]) {
					selectedDates[selectedDateString]?.slots.value.forEach((slotTime: { time: NgbTimeStruct }) => {
						slotsArray.push({
							type: formValue.interviewChannel,
							duration:
								formValue.interviewDuration === INTERVIEW_DURATIONS_CUSTOM
									? formValue.customDuration
									: formValue.interviewDuration,
							time: this.dateToTimeZoneUTC(
								Date.UTC(
									selectedDates[selectedDateString]?.year || 0,
									selectedDates[selectedDateString]?.month - 1 || 0,
									selectedDates[selectedDateString]?.day || 0,
									slotTime.time.hour,
									slotTime.time.minute,
									0,
								),
								formValue.timeZone,
							),

							timezone: formValue.timeZone,
							online_meetings:
								formValue.interviewChannel === INTERVIEW_CHANNEL.ONLINE
									? [
											{
												link: formValue.interviewId,
												passcode: formValue.interviewPassCode || '',
												type: formValue.meetingLinkType,
											},
									  ]
									: [],
							evaluation_form: formValue.evaluationForms,
							address: formValue.locationDropdown,
						});
					});
				}
			});
			return slotsArray;
		}
	}

	isCurrentUseAJobPostRecruiter(): boolean {
		return (
			this.currentUserService.isSuperAdmin() ||
			// if there is no recruiters, allow any one
			!this.jobPost.basic_details.recruiters.length ||
			(this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
				!!this.jobPost.basic_details.recruiters.find(
					recruiter => recruiter._id === this.currentUserService.getUserData().user._id,
				))
		);
	}
	// 0 rejected 1 accepted 2 pending 3 waiting
	getApplicationOffers(active: boolean = true): void {
		const isOfferCycleAction = this.currentStage.actions?.some(action => action.name === this.ACTIONS.OFFER_CYCLE);
		if (this.application._id && isOfferCycleAction) {
			this.applicationDetailService
				.getApplicationOffersHistory(this.application._id, this.application.current_stage.stage._id, active)
				.subscribe((data: HiringOfferModel[]) => {
					if (active) {
						this.activeOffer = data.find((offer: HiringOfferModel) => offer.active_offer);
					}
				});
		}
	}

	canShowMoveToNextStageButton(currentStage: CurrentStage): boolean {
		// if in Checklist with upload stage, show move to next stage button only if the all checklist items is ready and confirmed
		// if in Offer stage, show move to next stage button only if the offer is accepted from the approvers and candidate
		console.log(this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_STAGES));
		if (
			(this.checklistValues &&
				this.isActionVisible(this.ACTIONS.CHECKLIST_WITH_UPLOAD, this.application.current_stage) &&
				this.checklistActionService.checkIfCheckListWithUploadStageReady(this.checklistValues)) ||
			(this.isActionVisible(this.ACTIONS.OFFER_CYCLE, this.application.current_stage) &&
				this.activeOffer?.approved_by_approvers === 1 &&
				this.activeOffer.approved_by_jobseeker.approved === 1) ||
			this.currentUserService.isSuperAdmin() ||
			currentStage.stage.skippable ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_STAGES)
		) {
			return true;
		}

		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.PROFILE_APPROVAL)) {
			// if in shared stage, show move to next stage button only if the profile is accepted
			return this.application.shared[1] && this.application.shared[1].accepted;
		}
		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.INTERVIEW)) {
			return !!(this.activeInterview && this.activeInterview.evaluation.length);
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
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.config = this.unsuccessfulModalConfigInput;
		modalReference.result.then(
			reason => {
				this.moveToUnsuccessful(reason);
			},
			() => {},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	loadTimeZones(): void {
		this.timezonesService.loadTimeZones().subscribe(data => {
			this.timezones = data;
		});
	}

	dateToTimeZoneUTC(utcDate: number, timeZone: string): Date {
		const difference = TIME_ZONES[timeZone] * 3600 * 1000;
		utcDate -= difference;
		return new Date(utcDate);
	}
}
