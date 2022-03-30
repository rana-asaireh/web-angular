import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES, FIXED_ROLES, NUMBER_ROUND_2_DIGITS } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { Interviewer } from '@shared/models/interview.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { EvaluationFormLayoutService } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { EvaluationResultsService } from './evaluation-results.service';

@Component({
	selector: 'hyr-evaluation-results',
	templateUrl: './evaluation-results.component.html',
	styleUrls: ['./evaluation-results.component.scss'],
})
export class EvaluationResultsComponent implements OnInit {
	@Input() evaluationResults: EvaluationResult[] = [];
	@Input() jobPost!: JobPostGETModel;
	@Input() interviewers: Interviewer[] = [];
	@Input() application!: Applicant;
	canViewEvaluation = false;
	allEvaluationResults: EvaluationResult[] = [];
	averageScore = 0;
	scoreFullMark = 5;
	evaluationFormLayoutContent = '';
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		public evaluationResultsService: EvaluationResultsService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		public translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.canViewEvaluation =
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST) ||
			(this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
				!!this.jobPost.basic_details.recruiters.find(
					recruiter => recruiter._id === this.currentUserService.getUserData().user._id,
				));
		this.prepareAllEvaluationResultsArray();
		this.getActiveLayout();
	}

	prepareAllEvaluationResultsArray(): void {
		this.evaluationResults.forEach(evaluationResult => {
			this.allEvaluationResults.push(evaluationResult);
			this.averageScore += evaluationResult.score;
		});
		if (this.evaluationResults.length) {
			this.averageScore = this.averageScore / this.evaluationResults.length;
			// convert averageScore to out of 5
			this.averageScore = this.averageScore / 20.0;
		}
		this.interviewers.forEach(interviewer => {
			if (
				!this.evaluationResults.find(
					evaluationResult => evaluationResult.by._id === interviewer.interviewer._id,
				)
			) {
				// add the interviewers that didn't submit any evaluation yet
				this.allEvaluationResults.push({
					by: {
						first_name: interviewer.interviewer.first_name,
						middle_name: interviewer.interviewer.middle_name,
						last_name: interviewer.interviewer.last_name,
					},
				} as any);
			}
		});
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}
}
