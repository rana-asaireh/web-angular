import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import {
	EvaluationFormLayout,
	EvaluationFormLayoutGetModel,
	EvaluationFormLayoutList,
} from '@shared/models/evaluation-form-layout.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class SurveyLayoutService {
	constructor(private http: HttpClient) {}

	createLayout(layout: EvaluationFormLayout): Observable<any> {
		return this.http.post(apiPaths.admin.surveyLayout.create, layout).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	updateLayout(id: string, layoutData: EvaluationFormLayout): Observable<any> {
		return this.http.put(apiPaths.admin.surveyLayout.update.replace('{id}', id), layoutData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getAllLayouts(params: any): Observable<EvaluationFormLayoutList> {
		return this.http.get(apiPaths.admin.surveyLayout.getAll, { params }).pipe(
			map((data: any) => {
				return data as EvaluationFormLayoutList;
			}),
		);
	}

	getLayout(id: string): Observable<EvaluationFormLayoutGetModel> {
		return this.http.get(apiPaths.admin.surveyLayout.getItem.replace('{id}', id)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteLayout(id: string, restore = false): Observable<any> {
		return this.http.delete(`${apiPaths.admin.surveyLayout.delete.replace('{id}', id)}?_restore=${restore}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getActiveLayout(): Observable<EvaluationFormLayoutGetModel> {
		return this.http.get(apiPaths.admin.surveyLayout.getActiveLayout).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
