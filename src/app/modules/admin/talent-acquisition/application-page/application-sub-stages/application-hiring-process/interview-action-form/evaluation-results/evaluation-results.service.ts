import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Observable } from 'rxjs';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { Category, EvaluationMarkingCriterion, RecommendationOption } from '@shared/models/evaluation-forms.model';
import { EvaluationFormLayoutPreviewModalComponent } from '@modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview-modal/evaluation-form-layout-preview-modal.component';

@Injectable({
	providedIn: 'root',
})
export class EvaluationResultsService {
	fullNamePipe = new FullNamePipe();
	constructor(
		private modalService: NgbModal,
		private http: HttpClient,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	viewEvaluationForm(
		evaluationResult: Evaluation,
		isPreview: boolean,
		disableForm: boolean,
		evaluationFormLayoutContent: string,
		application: Applicant,
		interviewers: Interviewer[],
		interview?: InterviewGETModel,
	): void {
		const {
			candidateName,
			categories,
			markingCriteria,
			recommendationOptions,
			formValue,
			totalScore,
			showComment,
			candidateReferenceNo,
			layoutVariables,
			positionId,
			positionTitle,
			level,
		} = this.prepareEvaluationFormData({
			application,
			evaluationResult,
			interview,
		});
		const modal = this.modalService.open(EvaluationFormLayoutPreviewModalComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
		});
		modal.componentInstance.categories = categories;
		modal.componentInstance.markingCriteria = markingCriteria;
		modal.componentInstance.recommendationOptions = recommendationOptions;
		modal.componentInstance.isPreview = isPreview;
		modal.componentInstance.formValue = formValue;
		modal.componentInstance.disableForm = disableForm;
		modal.componentInstance.totalScore = totalScore; // convert the score to out of 5
		modal.componentInstance.content = evaluationFormLayoutContent;
		modal.componentInstance.showComment = showComment;
		modal.componentInstance.candidateName = candidateName;
		modal.componentInstance.interviewers = interviewers;
		modal.componentInstance.candidate_reference_no = candidateReferenceNo;
		modal.componentInstance.jobseeker = application.jobseeker;
		modal.componentInstance.layoutVariables = layoutVariables;
		modal.componentInstance.interview = interview;
		modal.componentInstance.position_id = positionId;
		modal.componentInstance.position_title = positionTitle;
		modal.componentInstance.level = level;
	}

	prepareEvaluationFormData({
		application,
		evaluationResult,
		interview,
	}: {
		evaluationResult: Evaluation;
		application: Applicant;
		interview?: InterviewGETModel;
	}): {
		categories: Category[];
		markingCriteria: EvaluationMarkingCriterion[];
		recommendationOptions: RecommendationOption[];
		formValue: any;
		totalScore: number;
		showComment: boolean;
		candidateName: string;
		candidateReferenceNo: string;
		layoutVariables: { [key: string]: string };
		positionId: number;
		positionTitle: string;
		level: string;
	} {
		const { evaluation_form, score } = evaluationResult;
		const {
			categories,
			recommendation_options,
			interviewer_information,
			evaluation_marking_criteria,
			show_comment,
			comment,
		} = evaluation_form;
		const { jobseeker, job_post } = application;
		const { first_name, last_name, jssi } = jobseeker;
		const { basic_details, extra_details } = job_post || {};
		const { title: positionTitle } = basic_details || {};
		const { job_post_number, basic_details: interviewBasicDetails, extra_details: interviewExtraDetails } =
			interview?.job_post || job_post || {};

		const formValue: any = {
			general_comments: comment || '',
			recommendation_options: recommendation_options || [],
			interviewer_information,
		};
		categories.forEach(category => {
			formValue[category._id] = {};
			formValue[category._id][category._id + 'Comments'] = category.comment || '';
			category.criteria.forEach(criterion => {
				formValue[category._id][criterion._id] = criterion.value;
				formValue[category._id][criterion._id + 'skip'] = !!criterion?.not_calculated;
			});
		});

		return {
			categories,
			markingCriteria: evaluation_marking_criteria,
			recommendationOptions: recommendation_options,
			formValue,
			totalScore: score / 20.0, // convert the score to out of 5
			showComment: show_comment,
			candidateName: `${first_name} ${last_name}`,
			candidateReferenceNo: jssi + '',
			layoutVariables: {
				position: positionTitle,
				full_name: `${first_name} ${last_name}`,
			},
			positionId: job_post_number,
			positionTitle: interviewBasicDetails?.title || '',
			level: this.getFieldTranslation.transform(
				extra_details?.salary_scale_units?.[0] || interviewExtraDetails?.salary_scale_units?.[0] || '',
			),
		};
	}

	getEvaluationFormsHistory(data: { interviewId: string; interviewerId: string }): Observable<Evaluation[]> {
		return this.http.get<Evaluation[]>(
			apiPaths.admin.talentAcquisition.getEvaluationHistory.replace('{interview_id}', data.interviewId),
			{
				params: {
					interviewer_id: data.interviewerId,
					limit: 100,
				},
			},
		);
	}
}
