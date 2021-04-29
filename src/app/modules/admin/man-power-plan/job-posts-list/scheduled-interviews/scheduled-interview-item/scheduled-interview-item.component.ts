import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { DAYS_OF_WEEK, FIXED_ROLES, INTERVIEW_TIME_TYPE, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { EvaluationFormGetModel, EvaluationSubmitModel } from '@shared/models/evaluation-forms.model';
import { Evaluation, InterviewGETModel, Slot } from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';
import { StandardEvaluationFormComponent } from 'src/app/modules/admin/evaluation-form/standard-evaluation/standard-evaluation-form/standard-evaluation-form.component';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-scheduled-interview-item',
	templateUrl: './scheduled-interview-item.component.html',
	styleUrls: ['./scheduled-interview-item.component.scss'],
	providers: [DatePipe],
})
export class ScheduledInterviewItemComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	@Output() evaluationFormSubmitted: EventEmitter<any> = new EventEmitter<any>();
	interviewerStr = '';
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

	constructor(
		private datePipe: DatePipe,
		private translate: TranslateService,
		private evaluationFormService: EvaluationFormService,
		public modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.checkPermissions();
		this.formatInterviewerStr();
		this.getInterviewTime();
		// this.getLastEvaluation();
	}

	getDifferenceInDays(date1: any, date2: any): number {
		const _MS_PER_DAY = 1000 * 60 * 60 * 24;
		// discard the time and time-zone information.
		const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
		const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
		return Math.floor(Math.abs(utc2 - utc1) / _MS_PER_DAY);
	}

	formatInterviewerStr(): void {
		const arr: string[] = [];
		this.interview.interviewers.forEach(interviewer => {
			arr.push(this.fullNamePipe.transform(interviewer as any));
		});
		this.interviewerStr = arr.join(', ');
	}

	formatSlotTime(slot: Slot): string {
		const startTime = this.datePipe.transform(slot.time, 'h:mm a');
		const endTimeDateObj = new Date(slot.time);
		endTimeDateObj.setMinutes(endTimeDateObj.getMinutes() + slot.duration);
		const endTime = this.datePipe.transform(endTimeDateObj, 'h:mm a');
		const date = this.datePipe.transform(endTimeDateObj, 'd MMM, y');
		const dayOfWeek = this.translate.instant(DAYS_OF_WEEK[endTimeDateObj.getDay()]);
		let slotStr = '';
		if (startTime && endTime && date) {
			slotStr = `${dayOfWeek} ${startTime} - ${endTime} (${slot.timezone}) ${date}`;
		}

		return slotStr;
	}

	getInterviewTime(): void {
		if (this.interview.type === INTERVIEW_TIME_TYPE.FIXED) {
			this.interviewTimeStr = this.formatSlotTime(this.interview.slots[0]);
			this.interviewDate = new Date(this.interview.slots[0].time);
		} else {
			const selectedSlot = this.interview.slots.find(slot => {
				return slot.response && slot.response.accepted;
			});
			if (selectedSlot) {
				this.interviewTimeStr = this.formatSlotTime(selectedSlot);
				this.interviewDate = new Date(selectedSlot.time);
			}
		}
		const now = new Date();
		this.evaluationFilled = this.checkIfCurrentUserFilledEvaluation();
		if (this.interviewDate < now && !this.evaluationFilled) {
			// if interview time passed and evaluation form not filled allow filling evaluation form
			this.canFillEvaluation = true;
			this.loadEvaluationForm(this.interview.details.evaluation_form);
		} else if (this.interviewDate >= now) {
			// if interview time hasn't passed yet set number of days until interview
			this.daysUntilInterview = this.getDifferenceInDays(this.interviewDate, now);
		}
	}

	checkIfCurrentUserFilledEvaluation(): boolean {
		const currentUserId = this.currentUserService.getUserData().user._id;
		this.currentEvaluation = this.interview.evaluation.find(evaluation => {
			return evaluation.by === currentUserId;
		});
		if (this.currentEvaluation) {
			this.evaluator = this.fullNamePipe.transform(
				this.interview.evaluators.find(evaluator => evaluator._id === currentUserId) as any,
			);
			this.evaluationForm = this.currentEvaluation.evaluation_form;
			return true;
		}
		return false;
	}

	loadEvaluationForm(id: string): void {
		this.evaluationFormService.getItem(id).subscribe(data => {
			this.evaluationForm = data;
		});
	}

	openEvaluationFormModal(formValue?: any): void {
		const form: FormGroup = new FormGroup({});
		const modal = this.modalService.open(StandardEvaluationFormComponent, { size: 'xl' });
		modal.componentInstance.categories = this.evaluationForm?.categories;
		modal.componentInstance.form = form;
		modal.componentInstance.isPreview = false;
		if (formValue) {
			modal.componentInstance.formValue = formValue;
			modal.componentInstance.disableForm = true;
		}
		modal.result
			.then(
				() => {
					// submit evaluation form
					const evaluationData = this.formatSubmitEvaluationData(form.value);
					this.submitEvaluation(this.interview._id, evaluationData);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	formatSubmitEvaluationData(formValue: any): EvaluationSubmitModel {
		return {
			evaluation_form: {
				name: this.evaluationForm?.name || '',
				comment: formValue.general_comments || '',
				categories:
					this.evaluationForm?.categories.map(category => {
						return {
							_id: category._id,
							name: category.name,
							weight: category.weight,
							comment: formValue[category._id][category._id + 'Comments'] || '',
							criteria: category.criteria.map(criterion => {
								return {
									_id: criterion._id,
									display_name: criterion.display_name,
									weight: criterion.weight,
									value: formValue[category._id][criterion._id],
								};
							}),
						};
					}) || [],
			},
		};
	}

	submitEvaluation(interviewId: string, evaluationData: any): void {
		this.talentAcquisitionService.submitEvaluation(interviewId, evaluationData).subscribe(() => {
			this.toastService.show(this.translate.instant('talent_acquisition.evaluation_submitted_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.evaluationFormSubmitted.emit();
		});
	}

	// getLastEvaluation(): void {
	// 	if (this.interview.evaluation.length) {
	// 		this.evaluationForm = this.interview.evaluation[0].evaluation_form;
	// 		// const fullNamePipe = new FullNamePipe();
	// 		this.evaluator = ''; // fullNamePipe.transform({
	// 		// first_name: this.interview.evaluation.by[0].first_name[0],
	// 		// middle_name: this.interview.evaluation.by[0].middle_name[0],
	// 		// last_name: this.interview.evaluation.by[0].last_name[0],
	// 		// } as any);
	// 	}
	// }

	viewEvaluation(): void {
		if (this.evaluationForm) {
			const formValue: any = {
				general_comments: this.evaluationForm.comment || '',
			};
			this.evaluationForm.categories.forEach(category => {
				formValue[category._id] = {};
				formValue[category._id][category._id + 'Comments'] = category.comment || '';
				category.criteria.forEach(criterion => {
					formValue[category._id][criterion._id] = criterion.value;
				});
			});
			this.openEvaluationFormModal(formValue);
		}
	}

	checkPermissions(): void {
		this.hasPermission =
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) || this.currentUserService.isSuperAdmin();
	}
}
