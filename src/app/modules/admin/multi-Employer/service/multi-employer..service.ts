import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class MultiEmployerService {
	constructor(private http: HttpClient) {}
	/**
	 * get Employers List
	 * @return Observable
	 */
	getEmployersList(filter: {} = {}): Observable<any> {
		return this.http.get(apiPaths.multiEmployer.company.getAll, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * employer Action
	 * @return Observable
	 */
	employerAction({ employerId, action }: { employerId: string; action: string }): Observable<any> {
		return this.http
			.post(
				apiPaths.multiEmployer.company.getById.replace('{id}', employerId as string) + `/action/${action}`,
				{},
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}
}
