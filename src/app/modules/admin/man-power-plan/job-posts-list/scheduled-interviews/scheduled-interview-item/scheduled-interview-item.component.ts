import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MapComponent } from '@shared/components/map/map.component';
import {
	DAYS_OF_WEEK,
	EVALUATION_FORM_QUESTION_TYPES,
	FIXED_ROLES,
	INTERVIEW_CHANNEL,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants';
import {
	Category,
	EvaluationFormGetModel,
	EvaluationSubmitModel,
	InterviewerInformation,
	RecommendationOption,
} from '@shared/models/evaluation-forms.model';
import { Evaluation, InterviewGETModel } from '@shared/models/interview.model';
import { LocationGetModel } from '@shared/models/locations.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { getDifferenceInDays, yearMonthDay } from '@shared/utilities/dates';
import { isObjectId } from '@shared/utilities/object-id';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';
import { EvaluationFormLayoutPreviewComponent } from 'src/app/modules/admin/settings/theme/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-scheduled-interview-item',
	templateUrl: './scheduled-interview-item.component.html',
	styleUrls: ['./scheduled-interview-item.component.scss'],
	providers: [DatePipe],
})
export class ScheduledInterviewItemComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	@Input() evaluationFormLayoutContent = '';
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
	interviewChannel = INTERVIEW_CHANNEL;
	scoreFullMark = 5;
	interviewLocation: LocationGetModel | undefined;

	constructor(
		private datePipe: DatePipe,
		public translate: TranslateService,
		private evaluationFormService: EvaluationFormService,
		public modalService: NgbModal,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private locationsService: LocationsService,
	) {}

	ngOnInit(): void {
		this.checkPermissions();
		this.formatInterviewerStr();
		this.getInterviewTime();
		if (
			this.interview.details.type === INTERVIEW_CHANNEL.FACE_TO_FACE &&
			this.interview.details.address &&
			isObjectId(this.interview.details.address)
		) {
			// if this is an id, then load location else it's old data
			this.loadLocation(this.interview.details.address);
		}
	}

	formatInterviewerStr(): void {
		const arr: string[] = [];
		this.interview.interviewers.forEach(interviewer => {
			arr.push(this.fullNamePipe.transform(interviewer as any));
		});
		this.interviewerStr = arr.join(', ');
	}

	formatSlotTime(time: Date, duration: number, timezone: string): string {
		const startTime = this.datePipe.transform(time, 'h:mm a');
		const endTimeDateObj = new Date(time);
		endTimeDateObj.setMinutes(endTimeDateObj.getMinutes() + duration);
		const endTime = this.datePipe.transform(endTimeDateObj, 'h:mm a');
		const date = this.datePipe.transform(endTimeDateObj, 'd MMM, y');
		const dayOfWeek = this.translate.instant(DAYS_OF_WEEK[endTimeDateObj.getDay()]);
		let slotStr = '';
		if (startTime && endTime && date) {
			slotStr = `${dayOfWeek} ${startTime} - ${endTime} (${timezone}) ${date}`;
		}

		return slotStr;
	}

	getInterviewTime(): void {
		this.interviewTimeStr = this.formatSlotTime(
			this.interview.details.time,
			this.interview.details.duration,
			this.interview.details.timezone,
		);
		this.interviewDate = new Date(this.interview.details.time);
		const now = new Date();
		this.evaluationFilled = this.checkIfCurrentUserFilledEvaluation();
		if (this.interviewDate < now && !this.evaluationFilled) {
			// if interview time passed and evaluation form not filled allow filling evaluation form
			this.canFillEvaluation = true;
			this.loadEvaluationForm(this.interview.details.evaluation_form);
		} else if (this.interviewDate >= now) {
			// if interview time hasn't passed yet set number of days until interview
			this.daysUntilInterview = getDifferenceInDays(this.interviewDate, now);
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

	openEvaluationFormModal(formValue?: any, score?: number): void {
		const form: FormGroup = new FormGroup({});
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.categories = this.evaluationForm?.categories;
		modal.componentInstance.markingCriteria = this.evaluationForm?.evaluation_marking_criteria;
		modal.componentInstance.recommendationOptions = this.evaluationForm?.recommendation_options;
		modal.componentInstance.form = form;
		modal.componentInstance.isPreview = false;
		modal.componentInstance.content = this.evaluationFormLayoutContent;
		if (formValue && score) {
			modal.componentInstance.formValue = formValue;
			modal.componentInstance.disableForm = true;
			modal.componentInstance.totalScore = score / 20.0; // convert the score to out of 5
		}
		modal.result
			.then(
				() => {
					// submit evaluation form
					const evaluationData = this.formatSubmitEvaluationData(form.value);
					if (this.freeQuestionsNamesValid(evaluationData.evaluation_form.categories)) {
						this.submitEvaluation(this.interview._id, evaluationData);
					} else {
						this.toastService.show(
							this.translate.instant('settings.evaluation_form.free_questions_names_error_msg'),
							{
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					}
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	formatSubmitEvaluationData(formValue: any): EvaluationSubmitModel {
		let recommendationValues: RecommendationOption[] = [];
		if (
			this.evaluationForm &&
			this.evaluationForm.recommendation_options &&
			this.evaluationForm.recommendation_options.length
		) {
			recommendationValues = this.evaluationForm.recommendation_options.map(option => {
				return {
					name: option.name,
					selected: false,
				};
			});
			const selectedOption = recommendationValues.find(
				option => option.name === formValue.recommendation_options,
			);
			if (selectedOption) {
				selectedOption.selected = true;
			}
		}
		const interviewerInformation: InterviewerInformation = {
			name: `${formValue.interviewer_information.first_name} ${formValue.interviewer_information.last_name}`,
			date: yearMonthDay(formValue.interviewer_information.date),
			role: formValue.interviewer_information.role,
		};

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
							criteria: category.criteria
								.filter(criterion => formValue[category._id][criterion._id])
								.map(criterion => {
									return {
										_id: criterion._id,
										display_name:
											criterion.display_name ||
											formValue[category._id]['display_name_' + criterion._id],
										weight: criterion.weight,
										value: formValue[category._id][criterion._id],
										type: criterion.type,
									};
								}),
							number_of_free_questions: category.number_of_free_questions,
						};
					}) || [],
				evaluation_marking_criteria: this.evaluationForm?.evaluation_marking_criteria || [],
				recommendation_options: recommendationValues,
				interviewer_information: interviewerInformation,
			},
		};
	}

	freeQuestionsNamesValid(categories: Category[]): boolean {
		let valid = true;
		categories.forEach(category => {
			const namesArr = category.criteria
				.filter(criterion => criterion.type === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION)
				.map(criterion => criterion.display_name);
			valid = valid && new Set(namesArr).size === namesArr.length;
		});
		return valid;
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

	viewEvaluation(): void {
		if (this.evaluationForm) {
			const formValue: any = {
				general_comments: this.evaluationForm.comment || '',
				recommendation_options: this.evaluationForm.recommendation_options || [],
				interviewer_information: this.evaluationForm.interviewer_information,
			};
			this.evaluationForm.categories.forEach(category => {
				formValue[category._id] = {};
				formValue[category._id][category._id + 'Comments'] = category.comment || '';
				category.criteria.forEach(criterion => {
					formValue[category._id][criterion._id] = criterion.value;
				});
			});
			this.openEvaluationFormModal(formValue, this.currentEvaluation?.score);
		}
	}

	checkPermissions(): void {
		this.hasPermission =
			this.currentUserService.hasFixedRole(FIXED_ROLES.interviewer.key) || this.currentUserService.isSuperAdmin();
	}

	loadLocation(id: string): void {
		this.locationsService.getLocationById(id).subscribe(data => {
			this.interviewLocation = data;
		});
	}

	openLocationOnMap(location: LocationGetModel): void {
		const modalReference = this.modalService.open(MapComponent, { size: 'lg' });
		modalReference.componentInstance.placeToSearchFor = location.address;
		modalReference.componentInstance.width = '100%';
		modalReference.componentInstance.height = '500';
		modalReference.result.then(
			() => {},
			() => {},
		);
	}
}
