import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Agency, AgencyStatistics, CandidateData } from '@shared/models/agency.model';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { Applicants } from '@shared/models/applicant';
import { SUPPRESS_ERRORS_FLAG } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class AgencyService {
	optionsList: any[] = [];

	constructor(private http: HttpClient) {}

	getAgenciesList(page: number = 1, filters: string = '', status: string = ''): Observable<any> {
		return this.http.get(`${apiPaths.agency.getAll}?page=${page}&${filters}&status=${status}&sort=_id:-1`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	searchAgencies(params = {}): Observable<any> {
		return this.http.get(apiPaths.agency.search, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	addNewAgency(body: any): Observable<any> {
		return this.http.post(`${apiPaths.agency.add}`, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	updateAgency(body: any, agencyId: string): Observable<any> {
		return this.http.put(`${apiPaths.agency.update.replace('{id}', agencyId)}`, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteAgency(body: any): Observable<any> {
		return this.http
			.delete(`${apiPaths.agency.delete.replace('{id}', body._id)}${body.deleted ? '?_restore=' + true : ''}`)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	shareJobToAgency(jobId: string, body: any): Observable<any> {
		return this.http
			.post(`${apiPaths.agency.shareJobToAgency.replace('{job_id}', jobId)}`, {
				agencies: body,
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	shareApplicationToAgency(applicationId: string, body: any): Observable<any> {
		return this.http
			.put(`${apiPaths.agency.shareApplicationToAgency.replace('{application_id}', applicationId)}`, {
				agency: body[0],
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	// fill options list of drop down
	fillDropDownOption(listArray: any): any {
		this.optionsList = [];
		listArray.map((item: any, index: number) => {
			this.optionsList.push({
				id: index,
				key: item._id,
				value: item.job_seeker || item.name,
			});
		});

		return this.optionsList;
	}

	getAgencyStatistics(agencyId: string | undefined): Observable<AgencyStatistics> {
		let param = '';
		if (agencyId) {
			param = `?id=${agencyId}`;
		}
		return this.http.get(`${apiPaths.agency.statistics}${param}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getAgencyDetails(agencyId: string): Observable<Agency> {
		return this.http.get(`${apiPaths.agency.details.replace('{id}', agencyId)}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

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

	applyToJob(candidateData: CandidateData): Observable<any> {
		return this.http.post(apiPaths.agency.applyToJob, candidateData).pipe(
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
		params = params.append('sort', 'createdAt:-1');
		options.params.forEach(param => {
			params = params.append(param.name, param.value);
		});
		return this.http.get(apiPaths.agency.uploadedApplications, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getSharedApplicationsWithAgency(page: number): Observable<Applicants> {
		return this.http.get(`${apiPaths.agency.sharedApplications}?page=${page}&sort=createdAt:-1`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getBulkCvTemplate(): Observable<any> {
		const headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
		return this.http.get(apiPaths.agency.bulkCvsTemplate, { headers, responseType: 'blob' }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	validateBulkCvs(cvs: any): Observable<any> {
		return this.http.patch(apiPaths.agency.validateBulkCvs, cvs, {
			params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
		});
	}
}
