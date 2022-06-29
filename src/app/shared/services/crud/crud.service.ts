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

	/**
	 * create new item
	 * @return Observable
	 */
	create(payload: any): Observable<any> {
		return this.http.post<any>(apiPaths.admin.survey.create, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	// get all list
	getAll(filter: {}): Observable<any> {
		return this.http.get<any>(`${apiPaths.admin.survey.getAll}`, { params: filter });
	}

	/**
	 * get item details
	 * @return Observable
	 */
	getItem(id: string | null): Observable<any> {
		return this.http.get<any>(apiPaths.admin.survey.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update item
	 * @return Observable
	 */
	update(payload: any, id: string | null): Observable<any> {
		return this.http.put<any>(apiPaths.admin.survey.update.replace('{id}', id as string), payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update item
	 * @return Observable
	 */
	delete(id: string, isDeleted: boolean): Observable<any> {
		return this.http.delete<any>(
			`${apiPaths.admin.survey.delete.replace('{id}', id as string)}?_restore=${isDeleted}`,
		);
	}
}
