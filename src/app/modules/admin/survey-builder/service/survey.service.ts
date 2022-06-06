import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class SurveyService {
	constructor(private http: HttpClient) {}

	// get all list
	getAll(filter: {}): Observable<any> {
		return this.http.get(`${apiPaths.admin.survey.getAll}`, { params: filter });
	}

	getAllCategories(): Observable<any> {
		return this.http.get(`${apiPaths.admin.surveyCategory.getAll}`);
	}
	/**
	 * get evaluation form item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<any> {
		return this.http.get(apiPaths.admin.survey.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getSubmitted(filter: {}): Observable<any> {
		return this.http.get(`${apiPaths.admin.survey.getSubmitted}`, { params: filter });
	}

	/**
	 * create new evaluation form
	 * @return Observable
	 */
	create(surveyData: any): Observable<any> {
		return this.http.post(apiPaths.admin.survey.create, surveyData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update evaluation form
	 * @return Observable
	 */
	update(evaluationFormData: any, id: string | null): Observable<any> {
		return this.http.put(apiPaths.admin.survey.update.replace('{id}', id as string), evaluationFormData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	delete(id: string, isDeleted: boolean): Observable<any> {
		return this.http.delete(`${apiPaths.admin.survey.delete.replace('{id}', id as string)}?_restore=${isDeleted}`);
	}

	getSentSurveyDetails(id: string): Observable<any> {
		return this.http.get(apiPaths.admin.survey.getSent.replace('{id}', id));
	}

	fillSurvey(surveyData: any): Observable<any> {
		return this.http.post(apiPaths.admin.survey.fill, surveyData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	sendSurvey(surveyData: any): Observable<any> {
		return this.http.post(apiPaths.admin.survey.send, surveyData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
