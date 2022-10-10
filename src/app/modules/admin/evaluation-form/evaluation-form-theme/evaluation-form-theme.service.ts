import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { EvaluationFormTheme, EvaluationFormThemeList } from '@shared/models/evaluation-form-theme.model';
import { EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';
import { Observable } from 'rxjs';
import { EVALUATION_FORM_QUESTION_TYPES } from '@shared/constants/general';

@Injectable({
	providedIn: 'root',
})
export class EvaluationFormThemeService {
	constructor(private http: HttpClient) {}

	create(theme: EvaluationFormTheme): Observable<EvaluationFormTheme> {
		return this.http.post(apiPaths.admin.evaluationFormThemes.create, theme) as Observable<EvaluationFormTheme>;
	}

	update(id: string, theme: EvaluationFormTheme): Observable<EvaluationFormTheme> {
		return this.http.put(
			apiPaths.admin.evaluationFormThemes.update.replace('{id}', id),
			theme,
		) as Observable<EvaluationFormTheme>;
	}

	getAll(params: any): Observable<EvaluationFormThemeList> {
		return this.http.get(apiPaths.admin.evaluationFormThemes.getAll, {
			params,
		}) as Observable<EvaluationFormThemeList>;
	}

	getById(id: string): Observable<EvaluationFormTheme> {
		return this.http.get(
			apiPaths.admin.evaluationFormThemes.getItem.replace('{id}', id),
		) as Observable<EvaluationFormTheme>;
	}

	delete(id: string, restore = false): Observable<EvaluationFormTheme> {
		return this.http.delete(
			`${apiPaths.admin.evaluationFormThemes.delete.replace('{id}', id)}?_restore=${restore}`,
		) as Observable<EvaluationFormTheme>;
	}

	getActive(): Observable<EvaluationFormTheme> {
		return this.http.get(apiPaths.admin.evaluationFormThemes.active) as Observable<EvaluationFormTheme>;
	}

	generatePreviewLayoutCategories(): any[] {
		return [
			{
				_id: '1',
				name: 'Weighted questions',
				number_of_free_questions: 0,
				weight: 30,
				criteria: [
					{
						_id: 'Q1',
						display_name: 'Question 1',
						type: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q2',
						display_name: 'Question 2',
						type: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q3',
						display_name: 'Question 3',
						type: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
						weight: 1,
					},
				],
			},
			{
				_id: '2',
				name: 'Yes or no questions',
				number_of_free_questions: 0,
				weight: 30,
				criteria: [
					{
						_id: 'Q1',
						display_name: 'Question 1',
						type: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q2',
						display_name: 'Question 2',
						type: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
						weight: 1,
					},
					{
						_id: 'Q3',
						display_name: 'Question 3',
						type: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
						weight: 1,
					},
				],
			},
			{
				_id: '2',
				name: 'Free questions',
				number_of_free_questions: 3,
				weight: 30,
				criteria: [
					{
						_id: 'Q1',
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
					{
						_id: 'Q2',
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
					{
						_id: 'Q3',
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
				],
			},
		];
	}

	generatePreviewLayoutMarkingCriteria(): EvaluationMarkingCriterion[] {
		return [
			{
				name: 'Low',
				value: 1,
			},
			{
				name: 'Mid',
				value: 2,
			},
			{
				name: 'Hight',
				value: 3,
			},
		];
	}
}
