import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { Applicant } from '@shared/models/applicant';
import { Evaluation } from '@shared/models/evaluation.model';
import { InterviewGETModel, Interviewer } from '@shared/models/interview.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Observable } from 'rxjs';
import { EvaluationFormLayoutPreviewComponent } from 'src/app/modules/admin/evaluation-form/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class EvaluationResultsService {
	fullNamePipe = new FullNamePipe();
	constructor(
		private modalService: NgbModal,
		private http: HttpClient,
		private currentUserService: CurrentUserService,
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
		const { first_name, last_name, job_seeker_sequential_id } = jobseeker;
		const { basic_details, extra_details } = job_post || {};
		const { title: positionTitle } = basic_details || {};
		const { job_post_number = '', basic_details: interviewBasicDetails, extra_details: interviewExtraDetails } =
			interview?.job_post || job_post || {};
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase();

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
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
		});
		modal.componentInstance.categories = categories;
		modal.componentInstance.markingCriteria = evaluation_marking_criteria;
		modal.componentInstance.recommendationOptions = recommendation_options;
		modal.componentInstance.isPreview = isPreview;
		modal.componentInstance.formValue = formValue;
		modal.componentInstance.disableForm = disableForm;
		modal.componentInstance.totalScore = score / 20.0; // convert the score to out of 5
		modal.componentInstance.content = evaluationFormLayoutContent;
		modal.componentInstance.showComment = show_comment;
		modal.componentInstance.candidateName = `${first_name} ${last_name}`;
		modal.componentInstance.interviewers = interviewers;
		modal.componentInstance.candidate_reference_no = `${job_seeker_sequential_id}`;
		modal.componentInstance.jobseeker = application.jobseeker;
		modal.componentInstance.layoutVariables = {
			position: positionTitle,
			full_name: `${first_name} ${last_name}`,
		};
		modal.componentInstance.interview = interview;
		modal.componentInstance.position_id = job_post_number || '';
		modal.componentInstance.position_title = interviewBasicDetails?.title || '';
		modal.componentInstance.level =
			extra_details?.salary_scale_units?.[0]?.translations?.[currentLang]?.name ||
			interviewExtraDetails?.salary_scale_units?.[0]?.translations?.[currentLang]?.name ||
			'';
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
