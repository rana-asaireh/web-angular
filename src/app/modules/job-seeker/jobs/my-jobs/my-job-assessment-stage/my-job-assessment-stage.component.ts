import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Applicant } from '@shared/models/applicant';
import { AssessmentSubmission } from '@shared/models/assessment.model';
import { Stage } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AssessmentsService } from 'src/app/modules/admin/assessment-builder/services/assessments.service';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { TIME_ZONES } from '@shared/constants/general';
import { ASSESSMENT_ACTIONS, SUBMISSION_STATUS } from '@shared/constants/stages';

@Component({
	selector: 'hyr-my-job-assessment-stage',
	templateUrl: './my-job-assessment-stage.component.html',
	styleUrls: ['./my-job-assessment-stage.component.scss'],
})
export class MyJobAssessmentStageComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() currentStage: Stage | null = null;
	submission!: AssessmentSubmission;
	TIME_ZONES = TIME_ZONES;
	reasonForm: FormGroup = new FormGroup({});
	SUBMISSION_STATUS = SUBMISSION_STATUS;

	constructor(
		private assessmentService: AssessmentsService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.loadSubmission();
	}

	loadSubmission(): void {
		this.assessmentService
			.getSubmissions({ job_application: this.application._id, stage: this.currentStage?._id || '' })
			.subscribe((submissions: AssessmentSubmission[]) => {
				if (submissions?.length) {
					this.submission = submissions[0];
				}
			});
	}

	acceptAssessment(): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.header = this.translateService.instant(
			'job_seeker.accept_assessment_confirmation_title',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'job_seeker.accept_assessment_confirmation_body',
		);
		modalReference.result
			.then(() => {
				this.acceptOrRejectAssessment(ASSESSMENT_ACTIONS.ACCEPT);
			})
			.catch(() => {});
	}

	rejectAssessment(): void {
		const modal = this.modalService.open(ReasonForRejectionComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modal.componentInstance.form = this.reasonForm;
		modal.componentInstance.min = 10;
		modal.result
			.then(() => {
				this.acceptOrRejectAssessment(ASSESSMENT_ACTIONS.REJECT, this.reasonForm.value.reason);
			})
			.catch(() => {});
	}

	acceptOrRejectAssessment(action: string, reason = ''): void {
		this.assessmentService
			.performAction(this.submission._id || '', action, {
				reason,
			})
			.subscribe(() => {
				if (action === ASSESSMENT_ACTIONS.ACCEPT) {
					this.toastService.show(
						this.translateService.instant('job_seeker.assessment_accepted_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
				} else {
					this.toastService.show(
						this.translateService.instant('job_seeker.assessment_rejected_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
				}
				this.loadSubmission();
			});
	}

	startAssessment(): void {
		this.router.navigate([`/job-seeker/assessments/${this.submission._id}`]);
	}

	canStartAssessmentSubmissionStatus(): boolean {
		return !(
			this.submission.status !== SUBMISSION_STATUS.ACCEPTED &&
			this.submission.status !== SUBMISSION_STATUS.STARTED
		);
	}

	canStartAssessment(): boolean {
		const currentDate = new Date();
		const startDate = new Date(this.submission.start_time);
		const endDate = new Date(this.submission.end_time);
		return (
			this.canStartAssessmentSubmissionStatus() &&
			currentDate.getTime() >= startDate.getTime() &&
			currentDate.getTime() <= endDate.getTime()
		);
	}

	canShowStartAssessmentButton(): boolean {
		const currentDate = new Date();
		const endDate = new Date(this.submission.end_time);
		return this.canStartAssessmentSubmissionStatus() && currentDate.getTime() < endDate.getTime();
	}
}
