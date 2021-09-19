import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { EvaluationFormLayout, EvaluationFormLayoutList } from '@shared/models/evaluation-form-layout.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class EvaluationFormLayoutService {
	constructor(private http: HttpClient) {}

	createLayout(layout: EvaluationFormLayout): Observable<any> {
		return this.http.post(apiPaths.admin.evaluationFormLayouts.create, layout).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getAllLayouts(params: any): Observable<EvaluationFormLayoutList> {
		return this.http.get(apiPaths.admin.evaluationFormLayouts.getAll, { params }).pipe(
			map((data: any) => {
				return data as EvaluationFormLayoutList;
			}),
		);
	}

	deleteLayout(id: string, restore = false): Observable<any> {
		return this.http
			.delete(`${apiPaths.admin.evaluationFormLayouts.delete.replace('{id}', id)}?_restore=${restore}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
