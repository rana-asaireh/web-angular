import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { EVALUATION_FORM_QUESTION_TYPES } from '@shared/constants';
import { SurveyTheme, SurveyThemeList } from '@shared/models/survey-theme.model';
import { SurveyMarkingCriterion } from '@shared/models/survey.model';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class SurveyThemeService {
	constructor(private http: HttpClient) {}

	create(theme: SurveyTheme): Observable<SurveyTheme> {
		return this.http.post(apiPaths.admin.surveyTheme.create, theme) as Observable<SurveyTheme>;
	}

	update(id: string, theme: SurveyTheme): Observable<SurveyTheme> {
		return this.http.put(apiPaths.admin.surveyTheme.update.replace('{id}', id), theme) as Observable<SurveyTheme>;
	}

	getAll(params: any): Observable<SurveyThemeList> {
		return this.http.get(apiPaths.admin.surveyTheme.getAll, {
			params,
		}) as Observable<SurveyThemeList>;
	}

	getById(id: string): Observable<SurveyTheme> {
		return this.http.get(apiPaths.admin.surveyTheme.getItem.replace('{id}', id)) as Observable<SurveyTheme>;
	}

	delete(id: string, restore = false): Observable<SurveyTheme> {
		return this.http.delete(
			`${apiPaths.admin.surveyTheme.delete.replace('{id}', id)}?_restore=${restore}`,
		) as Observable<SurveyTheme>;
	}

	getActive(): Observable<SurveyTheme> {
		return this.http.get(apiPaths.admin.surveyTheme.active) as Observable<SurveyTheme>;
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
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
					{
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
					{
						type: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
					},
				],
			},
		];
	}

	generatePreviewLayoutMarkingCriteria(): SurveyMarkingCriterion[] {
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
