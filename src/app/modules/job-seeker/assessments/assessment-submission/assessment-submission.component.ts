import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ASSESSMENT_ACTIONS, ASSESSMENT_SUBMISSION_STATUS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AssessmentSubmission, AssessmentSubmissionAnswer } from '@shared/models/assessment.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AssessmentsService } from 'src/app/modules/admin/assessment-builder/services/assessments.service';

@Component({
	selector: 'hyr-assessment-submission',
	templateUrl: './assessment-submission.component.html',
	styleUrls: ['./assessment-submission.component.scss'],
})
export class AssessmentSubmissionComponent implements OnInit {
	submission?: AssessmentSubmission;
	question?: AssessmentSubmissionAnswer;
	ASSESSMENT_SUBMISSION_STATUS = ASSESSMENT_SUBMISSION_STATUS;
	questionFormGroup: FormGroup = new FormGroup({});

	constructor(
		private assessmentsService: AssessmentsService,
		private route: ActivatedRoute,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const id = params.get('id') as string;
			if (id) {
				this.loadData(id);
			}
		});
	}

	loadData(id: string): void {
		this.assessmentsService.getSubmissionById(id).subscribe((submissionRes: AssessmentSubmission) => {
			this.submission = submissionRes;
			if (this.submission.status === ASSESSMENT_SUBMISSION_STATUS.STARTED) {
				this.assessmentsService.getQuestion(id).subscribe(questionRes => {
					this.question = questionRes.question;
					if (this.submission) {
						this.submission.current_question = questionRes.index;
					}
					this.questionFormGroup.reset();
				});
			} else {
				this.question = undefined;
			}
		});
	}

	startAssessment(): void {
		this.assessmentsService.performAction(this.submission?._id || '', ASSESSMENT_ACTIONS.START).subscribe(() => {
			this.toastService.show(this.translateService.instant('job_seeker.assessment_started_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.loadData(this.submission?._id || '');
		});
	}

	nextQuestion(validate = true): void {
		if (validate) {
			this.questionFormGroup.markAllAsTouched();
			if (!this.questionFormGroup.valid) {
				return;
			}
		}

		this.assessmentsService
			.performAction(this.submission?._id || '', ASSESSMENT_ACTIONS.NEXT_QUESTION, {
				answer: this.questionFormGroup.value.answer,
			})
			.subscribe(() => {
				this.toastService.show(this.translateService.instant('job_seeker.question_submitted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.loadData(this.submission?._id || '');
			});
	}

	canStartAssessment(): boolean {
		if (!this.submission?.status || this.submission?.status !== ASSESSMENT_SUBMISSION_STATUS.PENDING) {
			return false;
		}

		const currentDate = new Date();
		const startDate = new Date(this.submission.start_time);
		const endDate = new Date(this.submission.end_time);

		return currentDate.getTime() >= startDate.getTime() && currentDate.getTime() <= endDate.getTime();
	}

	completeAssessment(): void {
		this.assessmentsService.performAction(this.submission?._id || '', ASSESSMENT_ACTIONS.COMPLETE).subscribe(() => {
			this.toastService.show('job_seeker.assessment_completed_successfully', {
				delay: TOAST_DEFAULT_DELAY,
				classname: 'bg-success text-light',
			});
			this.loadData(this.submission?._id || '');
		});
	}
}
