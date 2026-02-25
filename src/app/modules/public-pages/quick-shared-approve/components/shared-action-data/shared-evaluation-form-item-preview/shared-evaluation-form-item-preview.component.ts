import { Component, Input, OnInit } from '@angular/core';
import { EvaluationResultsService } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-results/evaluation-results.service';
import { Applicant } from '@shared/models/applicant';
import { Category, EvaluationMarkingCriterion, RecommendationOption } from '@shared/models/evaluation-forms.model';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-shared-evaluation-form-item-preview',
	templateUrl: './shared-evaluation-form-item-preview.component.html',
	styleUrls: ['./shared-evaluation-form-item-preview.component.scss'],
})
export class SharedEvaluationFormItemPreviewComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	@Input() evaluation!: Evaluation;
	@Input() application!: Applicant;
	@Input() evaluationFormLayoutContent!: string;
	@Input() scoreFullMark!: number;
	categories: Category[] = [];
	markingCriteria: EvaluationMarkingCriterion[] = [];
	recommendationOptions: RecommendationOption[] = [];
	totalScore = 0;
	content = '';
	candidateName = '';
	candidateReferenceNo = '';
	layoutVariables: { [key: string]: string } = {};
	positionId!: number;
	positionTitle = '';
	level = '';
	formValue: any;
	showComment = false;

	constructor(private evaluationsResultService: EvaluationResultsService) {}

	ngOnInit(): void {
		this.initData();
	}

	initData(): void {
		const {
			categories,
			markingCriteria,
			recommendationOptions,
			totalScore,
			candidateName,
			candidateReferenceNo,
			layoutVariables,
			positionId,
			positionTitle,
			level,
			formValue,
			showComment,
		} = this.evaluationsResultService.prepareEvaluationFormData({
			application: this.application,
			evaluationResult: this.evaluation,
			interview: this.interview,
		});
		this.categories = categories;
		this.markingCriteria = markingCriteria;
		this.recommendationOptions = recommendationOptions;
		this.totalScore = totalScore;
		this.candidateName = candidateName;
		this.candidateReferenceNo = candidateReferenceNo;
		this.layoutVariables = layoutVariables;
		this.positionId = positionId;
		this.positionTitle = positionTitle;
		this.level = level;
		this.formValue = formValue;
		this.showComment = showComment;
	}
}
