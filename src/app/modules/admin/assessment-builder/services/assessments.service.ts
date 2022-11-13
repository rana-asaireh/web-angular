import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import {
	Assessment,
	AssessmentList,
	AssessmentSubmission,
	AssessmentSubmissionAnswer,
} from '@shared/models/assessment.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class AssessmentsService {
	constructor(private http: HttpClient) {}

	getAssessments(params: any = {}): Observable<AssessmentList> {
		return this.http.get<AssessmentList>(apiPaths.admin.assessments.getAll, { params });
	}

	getAssessmentById(id: string): Observable<Assessment> {
		return this.http.get<Assessment>(apiPaths.admin.assessments.getById.replace('{id}', id));
	}

	deleteAssessment(id: string, restore: boolean): Observable<Assessment> {
		return this.http.delete<Assessment>(
			`${apiPaths.admin.assessments.delete.replace('{id}', id)}?_restore=${restore}`,
		);
	}

	create(assessment: Assessment): Observable<Assessment> {
		return this.http.post<Assessment>(apiPaths.admin.assessments.create, assessment);
	}

	update(id: string, assessment: Assessment): Observable<Assessment> {
		return this.http.put<Assessment>(apiPaths.admin.assessments.update.replace('{id}', id), assessment);
	}

	getSubmissions(params: { [key: string]: string } = {}): Observable<AssessmentSubmission[]> {
		return this.http.get<AssessmentSubmission[]>(apiPaths.admin.assessments.submissions.getAll, { params });
	}

	getSubmissionById(id: string): Observable<AssessmentSubmission> {
		return this.http.get<AssessmentSubmission>(apiPaths.admin.assessments.submissions.getById.replace('{id}', id));
	}

	getQuestion(id: string): Observable<{ question: AssessmentSubmissionAnswer; index: number }> {
		return this.http.get<{ question: AssessmentSubmissionAnswer; index: number }>(
			apiPaths.admin.assessments.submissions.getQuestion.replace('{id}', id),
		);
	}

	inviteToAssessment(assessmentSubmit: any): Observable<AssessmentSubmission> {
		return this.http.post<AssessmentSubmission>(apiPaths.admin.assessments.submissions.create, assessmentSubmit);
	}

	performAction(
		id: string,
		action: string,
		body: { [param: string]: string } = {},
	): Observable<AssessmentSubmission> {
		return this.http.put<AssessmentSubmission>(
			apiPaths.admin.assessments.submissions.performAction.replace('{id}', id).replace('{action}', action),
			body,
		);
	}

	generateAssessmentPayload(assessment: Assessment): any {
		return {
			...assessment,
			numberOfQuestions: assessment.questions?.length,
		};
	}
}
