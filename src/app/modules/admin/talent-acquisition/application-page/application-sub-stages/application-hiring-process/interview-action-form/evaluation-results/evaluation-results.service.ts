import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { Evaluation, EvaluationsHistory } from '@shared/models/evaluation.model';
import { InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Observable } from 'rxjs';
import { EvaluationFormLayoutPreviewComponent } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';

@Injectable({
	providedIn: 'root',
})
export class EvaluationResultsService {
	fullNamePipe = new FullNamePipe();
	constructor(private modalService: NgbModal, private http: HttpClient) {}

	viewEvaluationForm(
		evaluationResult: Evaluation,
		isPreview: boolean,
		disableForm: boolean,
		evaluationFormLayoutContent: string,
		application: Applicant,
		interviewers: Interviewer[],
		interview?: InterviewGETModel,
	): void {
		const formValue: any = {
			general_comments: evaluationResult.evaluation_form.comment || '',
			recommendation_options: evaluationResult.evaluation_form.recommendation_options || [],
			interviewer_information: evaluationResult.evaluation_form.interviewer_information,
		};
		evaluationResult.evaluation_form.categories.forEach(category => {
			formValue[category._id] = {};
			formValue[category._id][category._id + 'Comments'] = category.comment || '';
			category.criteria.forEach(criterion => {
				formValue[category._id][criterion._id] = criterion.value;
				formValue[category._id][criterion._id + 'skip'] = !!criterion?.not_calculated;
			});
		});
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
			windowClass: 'modal-dialog-scrollable',
		});
		modal.componentInstance.categories = evaluationResult.evaluation_form.categories;
		modal.componentInstance.markingCriteria = evaluationResult.evaluation_form.evaluation_marking_criteria;
		modal.componentInstance.recommendationOptions = evaluationResult.evaluation_form.recommendation_options;
		modal.componentInstance.isPreview = isPreview;
		modal.componentInstance.formValue = formValue;
		modal.componentInstance.disableForm = disableForm;
		modal.componentInstance.totalScore = evaluationResult.score / 20.0; // convert the score to out of 5
		modal.componentInstance.content = evaluationFormLayoutContent;
		modal.componentInstance.showComment = evaluationResult.evaluation_form.show_comment;
		modal.componentInstance.candidateName = `${application.jobseeker.first_name} ${application.jobseeker.last_name}`;
		modal.componentInstance.interviewers = interviewers;
		modal.componentInstance.candidate_reference_no = `${application.jobseeker.job_seeker_sequential_id}`;
		modal.componentInstance.jobseeker = application.jobseeker;
		modal.componentInstance.layoutVariables = {
			position: application.job_post.basic_details.title,
			full_name: `${application.jobseeker.first_name} ${application.jobseeker.last_name}`,
		};
		modal.componentInstance.interview = interview;
	}

	getEvaluationFormsHistory(data: { interviewId: string; interviewerId: string }): Observable<EvaluationsHistory> {
		return this.http.get<EvaluationsHistory>(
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
