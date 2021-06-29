import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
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
	STAGE_ORDER,
} from '@shared/constants';
import { Applicant, CurrentStage } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { hoursMinutesSeconds, yearMonthDay } from '@shared/utilities/dates';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { SelectedDates } from './interview-action-form/interview-action-form.component';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { Stage, StageAction } from '@shared/models/stages.model';
import { PermissionsService } from '../../../services/permissions.service';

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
	nextStage: Stage | null = null;
	ACTIONS = STAGE_ACTIONS;
	currentStage!: Stage;
	interviewsList: InterviewGETModel[] = [];
	interviewActionFromEditMode = false;
	interviewFormSubmitted = false;
	interviewForm: FormGroup = new FormGroup({});
	selectedDates: SelectedDates = {};
	evaluationResults: EvaluationResult[] = [];
	unsuccessfulStage: Stage | undefined;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private permissionsService: PermissionsService,
	) {}
	ngOnInit(): void {
		if (this.application) {
			this.nextStage = this.getNextStage(this.application, this.stages);
			const currentStage = this.getCurrentStage(this.application, this.stages);
			if (currentStage) {
				this.currentStage = currentStage;
			}

			if (
				this.isActionVisible(STAGE_ACTIONS.INTERVIEW, this.application.current_stage) &&
				!this.interviewsList.length
			) {
				// here we need to load interviews list
				this.loadInterviews(this.application).subscribe((interviews: any) => {
					this.interviewsList = interviews.docs;
					this.interviewActionFromEditMode = !this.interviewsList.length;
				});
			}
		}
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.application?.currentValue) {
			if (this.application) {
				this.unsuccessfulStage = this.stages.find(stage => stage.order === STAGE_ORDER.UNSUCCESSFUL);
				this.nextStage = this.getNextStage(this.application, this.stages);
				const currentStage = this.getCurrentStage(this.application, this.stages);
				if (currentStage) {
					this.currentStage = currentStage;
				}
				if (
					this.isActionVisible(STAGE_ACTIONS.INTERVIEW, this.application.current_stage) &&
					!this.interviewsList.length
				) {
					// here we need to load interviews list
					this.loadInterviews(this.application).subscribe((interviews: any) => {
						this.interviewsList = interviews.docs;
						this.interviewActionFromEditMode = !this.interviewsList.length;
						if (this.interviewsList.length) {
							this.loadEvaluationResults(this.interviewsList[this.interviewsList.length - 1]._id);
						}
					});
				}
			}
		}
	}

	loadInterviews(application: Applicant): Observable<InterviewGETModel> {
		return this.talentAcquisitionService.getInterviews([], application._id);
	}

	loadEvaluationResults(interviewId: string): void {
		this.talentAcquisitionService.getEvaluationResults(interviewId).subscribe(data => {
			this.evaluationResults = data;
		});
	}

	moveToUnsuccessful(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.header = this.translateService
			.instant('talent_acquisition.move_to_stage_confirmation_popup_header')
			.replace('{next_stage}', this.unsuccessfulStage?.name);
		modalReference.componentInstance.body = this.translateService
			.instant('talent_acquisition.move_to_stage_confirmation_popup_body')
			.replace('{next_stage}', this.unsuccessfulStage?.name);
		modalReference.result.then(
			() => {
				this.talentAcquisitionService.rejectCandidate(this.application._id).subscribe(_ => {
					this.toastService.show(
						this.translateService
							.instant('talent_acquisition.candidate_moved_to_next_stage_successfully')
							.replace('{next_stage}', this.unsuccessfulStage?.name),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.refreshApplicant.emit({});
				});
			},
			() => {},
		);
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
				this.talentAcquisitionService
					.moveToStage(this.application._id, this.nextStage?._id || '')
					.subscribe(() => {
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
			},
			() => {},
		);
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

	getCurrentStage(application: Applicant, stages: Stage[]): Stage | undefined {
		return {
			...stages.find(stage => {
				return stage._id === application.current_stage.stage._id;
			}),
			...application.current_stage,
		} as any;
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
					link: formValue.interviewIdk,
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
					this.loadInterviews(this.application).subscribe((interviews: any) => {
						this.interviewsList = interviews.docs;
					});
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
					time: new Date(yearMonthDay(formValue.date) + ' ' + hoursMinutesSeconds(formValue.time)),
					timezone: formValue.timeZone,
					// TODO: change this to what backend built
					online_meetings: [
						{ link: formValue.interviewId || '', passcode: formValue.interviewPassCode || '' },
					],
					evaluation_form: formValue.evaluationForms,
					address: formValue.addressDetails,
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
							time: new Date(
								selectedDates[selectedDateString]?.year || 0,
								selectedDates[selectedDateString]?.month - 1 || 0,
								selectedDates[selectedDateString]?.day || 0,
								slotTime.time.hour,
								slotTime.time.minute,
								0,
							),

							timezone: formValue.timeZone,
							// TODO: change this to what backend built
							online_meetings: [{ link: formValue.interviewId, passcode: formValue.interviewPassCode }],
							evaluation_form: formValue.evaluationForms,
							address: formValue.addressDetails,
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

	canShowMoveToNextStageButton(currentStage: CurrentStage): boolean {
		if (this.currentUserService.isSuperAdmin()) {
			return true;
		}
		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.PROFILE_APPROVAL)) {
			// if in shared stage, show move to next stage button only if the profile is accepted
			return this.application.shared[1] && this.application.shared[1].accepted;
		}
		if (currentStage.actions.find(action => action.name === STAGE_ACTIONS.INTERVIEW)) {
			const activeInterview = this.interviewsList.find(interview => interview.active);
			return !!(activeInterview && activeInterview.evaluation.length);
		}
		return true;
	}

	isCurrentUserAnAgencyWithInchargeChecklistItem(): boolean {
		return this.permissionsService.isAllowedAction('share_to_agency', {
			applicationData: this.application,
			jobDetails: this.jobPost,
		});
	}
}
