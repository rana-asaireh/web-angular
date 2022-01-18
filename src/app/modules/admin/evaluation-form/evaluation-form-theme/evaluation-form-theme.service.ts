import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { EvaluationFormTheme, EvaluationFormThemeList } from '@shared/models/evaluation-form-theme.model';
import { Observable } from 'rxjs';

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
}
