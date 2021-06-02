import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { AgencyStatistics } from '@shared/models/agency.model';
import { Applicants } from '@shared/models/applicant';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class AgencyService {
	constructor(private http: HttpClient) {}

	getSharedJobs(options: {
		page: number;
		params: { name: string; value: string }[];
	}): Observable<AgencySharedJobsGetModel> {
		let params = new HttpParams();
		params = params.append('page', options.page + '');
		options.params.forEach(param => {
			params = params.append(param.name, param.value);
		});
		return this.http.get(apiPaths.agency.sharedJobs, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getAgencyStatistics(): Observable<AgencyStatistics> {
		return this.http.get(apiPaths.agency.statistics).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getUploadedApplicationsToJobPost(
		jobPostId: string,
		options: { page: number; params: { name: string; value: string }[] },
	): Observable<Applicants> {
		let params = new HttpParams();
		params = params.append('job_post', jobPostId);
		params = params.append('page', options.page + '');
		options.params.forEach(param => {
			params = params.append(param.name, param.value);
		});
		return this.http.get(apiPaths.agency.uploadedApplications, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
