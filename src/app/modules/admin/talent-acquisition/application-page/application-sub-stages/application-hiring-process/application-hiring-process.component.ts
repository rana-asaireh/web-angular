import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ACTIONS, INTERVIEW_TIME_TYPE, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Action, Applicant } from '@shared/models/applicant';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Stage } from '@shared/models/stage';
import { ToastService } from '@shared/services/toast/toast.service';
import { hoursMinutesSeconds, yearMonthDay } from '@shared/utilities/dates';
import { Observable } from 'rxjs';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { SelectedDates } from './interview-action-from/interview-action-from.component';

@Component({
	selector: 'hyr-application-hiring-process',
	templateUrl: './application-hiring-process.component.html',
	styleUrls: ['./application-hiring-process.component.scss'],
})
export class ApplicationHiringProcessComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	interviewActionFormComponentReference!: any;
	nextStage: Stage | null = null;
	ACTIONS = ACTIONS;
	currentStage!: Stage;
	interviewsList: InterviewGETModel[] = [];
	interviewActionFromEditMode = false;
	interviewFormSubmitted = false;
	interviewForm: FormGroup = new FormGroup({});
	selectedDates: SelectedDates = {};

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	ngOnInit(): void {
		if (this.application) {
			this.nextStage = this.getNextStage(this.application, this.stages);
			const currentStage = this.getCurrentStage(this.application, this.stages);
			if (currentStage) {
				this.currentStage = currentStage;
			}

			if (this.isCurrentStageContainsInterviewAction() && !this.interviewsList.length) {
				// here we need to load interviews list
				this.loadInterviews(this.application).subscribe((interviews: any) => {
					this.interviewsList = interviews;
					this.interviewActionFromEditMode = !this.interviewsList.length;
				});
			}
		}
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.application?.currentValue) {
			if (this.application) {
				this.nextStage = this.getNextStage(this.application, this.stages);
				const currentStage = this.getCurrentStage(this.application, this.stages);
				if (currentStage) {
					this.currentStage = currentStage;
				}
				if (this.isCurrentStageContainsInterviewAction() && !this.interviewsList.length) {
					// here we need to load interviews list
					this.loadInterviews(this.application).subscribe((interviews: any) => {
						this.interviewsList = interviews;
					});
				}
			}
		}
	}

	loadInterviews(application: Applicant): Observable<InterviewGETModel> {
		return this.talentAcquisitionService.getInterviews(application._id);
	}

	moveToShortList(): void {
		this.talentAcquisitionService.moveCandidateToShortList(this.application._id).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.refreshApplicant.emit({});
		});
	}

	shareWithHiringManager(): void {
		this.talentAcquisitionService.shareToHiringManager(this.application._id).subscribe(_ => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.shared_with_hiring_manager_successfully'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
		});
	}
	moveToUnsuccessful(): void {
		this.talentAcquisitionService.rejectCandidate(this.application._id).subscribe(_ => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.candidate_moved_to_unsuccessful'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
		});
	}

	moveToTheNextStage(): void {
		this.talentAcquisitionService.moveToStage(this.application._id, this.nextStage?._id || '').subscribe(() => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.move_to_the_next_stage_successful'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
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

	isActionsVisible(action: string /* , actions: Action[] */): boolean {
		return action === ACTIONS.INTERVIEW;
		// TODO: this should check for action instead of fixed interview action
		// return !!actions.find((act: Action) => act.name === action);
	}

	isInterviewActionVisible(nextStageActions?: Action[]): boolean {
		// this should check for interview action in the next stage, if so show it here
		return !!(nextStageActions || []).find((action: Action) => action.name === ACTIONS.INTERVIEW);
	}

	moveToInterview(): void {
		/* this.talentAcquisitionService.moveCandidateToInterview(this.application._id).subscribe(_ => {
			this.toastService.show(this.translateService.instant('talent_acquisition.moved_interview_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.refreshApplicant.emit({});
		}); */
		const newCurrentStage = this.stages.find(stage => stage._id === this.nextStage?._id);
		if (newCurrentStage) {
			this.application.current_stage.stage = newCurrentStage;
		}
		this.nextStage = this.getNextStage(this.application, this.stages);
	}

	isCurrentStageContainsInterviewAction(): boolean {
		// TODO: remove test code
		return this.application.current_stage.stage.name === 'Interview';
		/* const currentStage = this.stages.find(stage => stage._id === this.application.current_stage.stage?._id);
		return !!currentStage?.actions?.find(action => {
			return action.name === ACTIONS.INTERVIEW;
		}); */
	}

	getCurrentStage(application: Applicant, stages: Stage[]): Stage | undefined {
		return stages.find(stage => {
			return stage._id === application.current_stage.stage._id;
		});
	}

	enableInterviewEditMode(): void {
		this.interviewActionFromEditMode = true;
	}

	inviteToInterview(): void {
		this.interviewFormSubmitted = true;
		this.interviewForm.markAllAsTouched();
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
					passCode: formValue.interviewPassCode,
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
						this.interviewsList = interviews;
					});
				});
		}
	}
	getInterviewPayloadSlots(formValue: any, selectedDates: SelectedDates): any {
		if (formValue.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
			return [
				{
					type: formValue.interviewChannel,
					duration: formValue.interviewDuration,
					time: new Date(yearMonthDay(formValue.date) + ' ' + hoursMinutesSeconds(formValue.time)),
					timezone: formValue.timeZone,
					// TODO: change this to what backend built
					online_meetings: [{ link: formValue.interviewId }],
					evaluation_form: formValue.evaluationForms,
				},
			];
		} else {
			const slotsArray: any[] = [];
			Object.keys(selectedDates).forEach(selectedDateString => {
				if (selectedDates[selectedDateString]) {
					selectedDates[selectedDateString]?.slots.value.forEach((slotTime: { time: NgbTimeStruct }) => {
						slotsArray.push({
							type: formValue.interviewChannel,
							duration: formValue.interviewDuration,
							time: new Date(
								selectedDates[selectedDateString]?.year || 0,
								selectedDates[selectedDateString]?.month || 0,
								selectedDates[selectedDateString]?.day || 0,
								slotTime.time.hour,
								slotTime.time.minute,
								slotTime.time.second,
							),
							timezone: formValue.timeZone,
							// TODO: change this to what backend built
							online_meetings: [{ link: formValue.interviewId }],
							evaluation_form: formValue.evaluationForms,
						});
					});
				}
			});
			return slotsArray;
		}
	}
}
