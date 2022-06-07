import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Params } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import {
	SurveyLayout,
	SurveyLayoutGetModel,
	SurveyLayoutList,
	SurveyLayoutResponse,
} from '@shared/models/survey-layout.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class SurveyLayoutService {
	constructor(private http: HttpClient) {}

	createLayout(layout: SurveyLayout): Observable<SurveyLayout> {
		return this.http.post<SurveyLayout>(apiPaths.admin.surveyLayout.create, layout).pipe(
			map((data: SurveyLayout) => {
				return data;
			}),
		);
	}

	updateLayout(id: string, layoutData: SurveyLayout): Observable<SurveyLayout> {
		return this.http.put<SurveyLayout>(apiPaths.admin.surveyLayout.update.replace('{id}', id), layoutData).pipe(
			map((data: SurveyLayout) => {
				return data;
			}),
		);
	}

	getAllLayouts(params: Params): Observable<SurveyLayoutList> {
		return this.http
			.get<SurveyLayoutResponse>(apiPaths.admin.surveyLayout.getAll, { params })
			.pipe(
				map((data: SurveyLayoutResponse) => {
					return data as SurveyLayoutList;
				}),
			);
	}

	getLayout(id: string): Observable<SurveyLayoutGetModel> {
		return this.http.get<SurveyLayoutGetModel>(apiPaths.admin.surveyLayout.getItem.replace('{id}', id)).pipe(
			map((data: SurveyLayoutGetModel) => {
				return data;
			}),
		);
	}

	deleteLayout(id: string, restore = false): Observable<SurveyLayout> {
		return this.http
			.delete<SurveyLayout>(`${apiPaths.admin.surveyLayout.delete.replace('{id}', id)}?_restore=${restore}`)
			.pipe(
				map((data: SurveyLayout) => {
					return data;
				}),
			);
	}

	getActiveLayout(): Observable<SurveyLayoutGetModel> {
		return this.http.get<SurveyLayoutGetModel>(apiPaths.admin.surveyLayout.getActiveLayout).pipe(
			map((data: SurveyLayoutGetModel) => {
				return data;
			}),
		);
	}
}
