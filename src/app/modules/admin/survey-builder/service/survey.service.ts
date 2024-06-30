import { SentSurveyGetModel, Survey, SurveyGetModel } from './../../../../shared/models/survey.model';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Category, Surveys } from '@shared/models/survey.model';

@Injectable({
	providedIn: 'root',
})
export class SurveyService {
	constructor(private http: HttpClient) {}

	// get all list
	getAll(filter: {}): Observable<Surveys> {
		return this.http.get<Surveys>(`${apiPaths.admin.survey.getAll}`, { params: filter });
	}

	getAllCategories(): Observable<Category[]> {
		return this.http.get<Category[]>(`${apiPaths.admin.surveyCategory.getAll}`);
	}
	/**
	 * get Survey  item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<SurveyGetModel> {
		return this.http.get<SurveyGetModel>(apiPaths.admin.survey.getItem.replace('{id}', id as string)).pipe(
			map((data: SurveyGetModel) => {
				return data;
			}),
		);
	}

	getSubmitted(filter: {}): Observable<SentSurveyGetModel[]> {
		return this.http.get<SentSurveyGetModel[]>(`${apiPaths.admin.survey.getSubmitted}`, { params: filter });
	}

	/**
	 * create new survey
	 * @return Observable
	 */
	create(surveyData: any): Observable<Survey> {
		return this.http.post<Survey>(apiPaths.admin.survey.create, surveyData).pipe(
			map((data: Survey) => {
				return data;
			}),
		);
	}

	/**
	 * update survey
	 * @return Observable
	 */
	update(surveyData: any, id: string | null): Observable<Survey> {
		return this.http.put<Survey>(apiPaths.admin.survey.update.replace('{id}', id as string), surveyData).pipe(
			map((data: Survey) => {
				return data;
			}),
		);
	}

	delete(id: string, isDeleted: boolean): Observable<Survey> {
		return this.http.delete<Survey>(
			`${apiPaths.admin.survey.delete.replace('{id}', id as string)}?_restore=${isDeleted}`,
		);
	}

	getSentSurveyDetails(id: string): Observable<any> {
		return this.http.get(apiPaths.admin.survey.getSent.replace('{id}', id));
	}

	fillSurvey(surveyData: any): Observable<Survey> {
		return this.http.post<Survey>(apiPaths.admin.survey.fill, surveyData).pipe(
			map((data: Survey) => {
				return data;
			}),
		);
	}

	sendSurvey(surveyData: { application_id: string; data: {} }): Observable<any> {
		return this.http.post<Survey>(apiPaths.admin.survey.send, surveyData).pipe(
			map((data: Survey) => {
				return data;
			}),
		);
	}
}
