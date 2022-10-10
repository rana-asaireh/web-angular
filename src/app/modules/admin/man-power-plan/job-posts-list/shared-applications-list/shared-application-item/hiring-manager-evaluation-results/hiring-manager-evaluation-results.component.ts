import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { EvaluationResult } from '@shared/models/evaluation-results.model';
import { InterviewGETModel } from '@shared/models/interview.model';
import { EvaluationResultsService } from 'src/app/modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-results/evaluation-results.service';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-hiring-manager-evaluation-results',
	templateUrl: './hiring-manager-evaluation-results.component.html',
	styleUrls: ['./hiring-manager-evaluation-results.component.scss'],
})
export class HiringManagerEvaluationResultsComponent implements OnInit {
	@Input() activeInterview!: InterviewGETModel;
	@Input() applicant!: Applicant;
	@Input() evaluationResults: EvaluationResult[] = [];
	@Input() evaluationFormLayoutContent = '';
	allEvaluationResults: EvaluationResult[] = [];
	averageScore = 0;
	scoreFullMark = 5;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.interview_results',
		type: 'info',
		isSubmitButtonShown: false,
	};

	constructor(
		public modal: NgbActiveModal,
		public evaluationResultsService: EvaluationResultsService,
		public translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.evaluationResults.forEach(evaluationResult => {
			this.allEvaluationResults.push(evaluationResult);
			this.averageScore += evaluationResult.score;
		});
		if (this.evaluationResults.length) {
			this.averageScore = this.averageScore / this.evaluationResults.length;
			// convert averageScore to out of 5
			this.averageScore = this.averageScore / 20.0;
		}
		this.activeInterview.interviewers.forEach(interviewer => {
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
}
