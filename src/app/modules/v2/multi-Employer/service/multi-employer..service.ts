import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { JobPostDataElastic } from '@shared/models/dashboard-data.model';
import { getDifferenceInDays } from '@shared/utilities/dates';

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
	 * update Employer
	 * @return Observable
	 */
	updateEmployer({
		employerId,
		step = 2,
		profileData,
	}: {
		employerId: string;
		profileData: any;
		step?: number;
	}): Observable<any> {
		return this.http
			.put(apiPaths.multiEmployer.company.update.replace('{id}', employerId), { step, ...profileData })
			.pipe(
				map(data => {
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

	/**
	 *get Job Post Data
	 * @return Observable
	 */

	getJobPostData(query: {} = {}): Observable<JobPostDataElastic> {
		return this.http.get<JobPostDataElastic>(`${apiPaths.dashboard.getJobPostData}?${query}`).pipe(
			map(data => {
				return data;
			}),
		);
	}

	/**
	 * employer Action
	 * @return Observable
	 */
	jobsAction({ jobId, action, reason }: { jobId: string; action: string; reason?: string }): Observable<any> {
		return this.http
			.post(apiPaths.multiEmployer.jobs.getById.replace('{id}', jobId as string) + `/action/${action}`, {
				...(reason && { rejection_reason: reason }),
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	clacdaysToClose({ expiryDate }: { expiryDate: string }): number {
		const now = new Date();
		if (new Date(expiryDate) > now) {
			return getDifferenceInDays(now, new Date(expiryDate));
		} else {
			return -1;
		}
	}
}
