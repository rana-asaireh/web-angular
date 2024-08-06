import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AssessmentSubmission, AssessmentSubmissionAnswer } from '@shared/models/assessment.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AssessmentsService } from 'src/app/modules/admin/assessment-builder/services/assessments.service';

import { ASSESSMENT_ACTIONS, SUBMISSION_STATUS } from '@shared/constants/stages';

@Component({
	selector: 'hyr-assessment-submission',
	templateUrl: './assessment-submission.component.html',
	styleUrls: ['./assessment-submission.component.scss'],
})
export class AssessmentSubmissionComponent implements OnInit {
	submission?: AssessmentSubmission;
	question?: AssessmentSubmissionAnswer;
	SUBMISSION_STATUS = SUBMISSION_STATUS;
	questionFormGroup: FormGroup = new FormGroup({});
	isLoading = false;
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
		this.isLoading = true;
		this.assessmentsService.getSubmissionById(id).subscribe(
			(submissionRes: AssessmentSubmission) => {
				this.submission = submissionRes;
				if (this.submission.status === SUBMISSION_STATUS.STARTED) {
					this.assessmentsService
						.getQuestion(id)
						.subscribe((questionRes: { question: AssessmentSubmissionAnswer; index: number }) => {
							this.question = questionRes.question;
							if (this.submission) {
								this.submission.current_question = questionRes.index;
							}
							this.questionFormGroup.reset();
							this.isLoading = false;
						});
				} else {
					this.question = undefined;
					this.isLoading = false;
				}
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	startAssessment(): void {
		this.assessmentsService.performAction(this.submission?._id || '', ASSESSMENT_ACTIONS.START).subscribe(() => {
			this.toastService.show(this.translateService.instant('job_seeker.assessment_started_successfully'), {
				classname: 'bg-success text-light',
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
		this.isLoading = true;
		this.assessmentsService
			.performAction(this.submission?._id || '', ASSESSMENT_ACTIONS.NEXT_QUESTION, {
				answer: this.questionFormGroup.value.answer,
			})
			.subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('job_seeker.question_submitted_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.loadData(this.submission?._id || '');
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	completeAssessment(): void {
		this.assessmentsService.performAction(this.submission?._id || '', ASSESSMENT_ACTIONS.COMPLETE).subscribe(() => {
			setTimeout(() => {
				this.toastService.show(
					this.submission?.status === SUBMISSION_STATUS.INCOMPLETE
						? 'job_seeker.the_assessment_time_has_ended_and_your_status_is_incomplete'
						: 'job_seeker.assessment_completed_successfully',
					{
						classname:
							this.submission?.status === SUBMISSION_STATUS.INCOMPLETE
								? 'bg-warning text-light'
								: 'bg-success text-light',
					},
				);
			}, 1000);
			this.loadData(this.submission?._id || '');
		});
	}
}
