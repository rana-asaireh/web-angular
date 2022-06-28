import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { MapComponent } from '@shared/components/map/map.component';
import {
	DAYS_OF_WEEK,
	INPUT_BUILDER_TYPES,
	INTERVIEW_CHANNEL,
	NUMBER_ROUND_2_DIGITS,
	TIME_ZONES,
} from '@shared/constants';
import { EvaluationFormGetModel } from '@shared/models/evaluation-forms.model';
import { Evaluation, Interviewer, InterviewGETModel } from '@shared/models/interview.model';
import { LocationGetModel } from '@shared/models/locations.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { getDifferenceInDays } from '@shared/utilities/dates';
import { isObjectId } from '@shared/utilities/object';
import { LocationsService } from 'src/app/modules/admin/dropdown-values/locations/locations.service';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';
import { EvaluationFormLayoutPreviewComponent } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { Option } from '@shared/models/dynamic-input.model';
import { FIXED_ROLES } from '@shared/constants/roles';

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
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(
		private datePipe: DatePipe,
		public translate: TranslateService,
		private evaluationFormService: EvaluationFormService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private locationsService: LocationsService,
		private router: Router,
		private translateService: TranslateService,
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
			arr.push(this.fullNamePipe.transform(interviewer.interviewer));
		});
		this.interviewerStr = arr.join(', ');
	}

	formatSlotTime(time: Date, duration: number, timezone: string): string {
		const startTime = this.datePipe.transform(time, 'h:mm a', 'GMT+' + TIME_ZONES[timezone]);
		const endTimeDateObj = new Date(time);
		endTimeDateObj.setMinutes(endTimeDateObj.getMinutes() + duration);
		const endTime = this.datePipe.transform(endTimeDateObj, 'h:mm a', 'GMT+' + TIME_ZONES[timezone]);
		const date = this.datePipe.transform(endTimeDateObj, 'd MMM, y', 'GMT+' + TIME_ZONES[timezone]);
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
		} else if (this.interviewDate >= now) {
			// if interview time hasn't passed yet set number of days until interview
			this.daysUntilInterview = getDifferenceInDays(this.interviewDate, now);
		}
	}

	checkIfCurrentUserFilledEvaluation(): boolean {
		const currentUserId = this.currentUserService.getUserData().user._id;
		this.currentEvaluation = this.interview.evaluation.find(evaluation => {
			return evaluation.by._id === currentUserId;
		});
		if (this.currentEvaluation) {
			this.evaluator = this.fullNamePipe.transform(
				this.interview.evaluation.find(evaluator => evaluator.by._id === currentUserId)?.by as any,
			);
			this.evaluationForm = this.currentEvaluation.evaluation_form;
			return true;
		}
		return false;
	}

	openEvaluationFormModal(formValue?: any, score?: number, evaluationForm?: EvaluationFormGetModel): void {
		if (!evaluationForm) {
			if (!this.currentUserService.isSuperAdmin()) {
				// If not super admin find the corresponded form
				const interviewer = this.interview.interviewers.find(
					interviewerObject =>
						interviewerObject.interviewer._id === this.currentUserService.getUserData().user._id,
				);
				if (interviewer) {
					this.loadEvaluationFormDetails(interviewer.evaluation_form._id);
				}
			} else {
				const availableEvaluationForms: { [key: string]: Option } = {};
				this.interview.interviewers.forEach((interviewer: Interviewer) => {
					availableEvaluationForms[interviewer.evaluation_form._id] = {
						_id: interviewer.evaluation_form._id,
						option: interviewer.evaluation_form.name,
					};
				});
				// If super admin show list of available forms
				if (Object.keys(availableEvaluationForms).length === 1) {
					this.loadEvaluationFormDetails(this.interview.interviewers[0].evaluation_form._id);
				} else {
					const modal = this.modalService.open(ModalComponent);
					modal.componentInstance.header = this.translateService.instant('interview.select_evaluation_form');
					modal.componentInstance.body = `<h5 class="mb-4">${this.translateService.instant(
						'interview.multipe_forms_found_please_select',
					)}</h5>`;
					modal.componentInstance.type = MODAL_TYPES.FORM;
					modal.componentInstance.inputs = [
						{
							key: 'evaluationFormId',
							label: 'talent_acquisition.evaluation_form',
							config: {
								classes: 'text-align',
							},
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
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.categories = evaluationForm?.categories;
		modal.componentInstance.markingCriteria = evaluationForm?.evaluation_marking_criteria;
		modal.componentInstance.recommendationOptions = evaluationForm?.recommendation_options;
		modal.componentInstance.form = form;
		modal.componentInstance.layoutVariables = {
			full_name:
				this.interview.job_application.jobseeker.first_name +
				' ' +
				this.interview.job_application.jobseeker.last_name,
			position: this.interview.job_application.job_post.basic_details.title,
		};
		modal.componentInstance.isPreview = false;
		modal.componentInstance.content = this.evaluationFormLayoutContent;
		modal.componentInstance.evaluationFormName = evaluationForm?.name;
		modal.componentInstance.interviewId = this.interview._id;
		if (formValue) {
			modal.componentInstance.formValue = formValue;
		}
		if (score) {
			modal.componentInstance.disableForm = true;
			modal.componentInstance.totalScore = score / 20.0; // convert the score to out of 5
		}
		modal.result
			.then(
				() => {
					this.evaluationFormSubmitted.emit();
				},
				() => {},
			)
			.catch(() => {})
			.finally();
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
			this.openEvaluationFormModal(formValue, this.currentEvaluation?.score, this.evaluationForm);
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

	redirectToJobDetails(): void {
		this.router.navigate(['/jobs/details/' + this.interview.job_application.job_post._id]);
	}
}
