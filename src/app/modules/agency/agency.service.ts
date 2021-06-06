import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { AgencyStatistics, CandidateData } from '@shared/models/agency.model';
import { SUPPRESS_ERRORS_FLAG } from '@shared/constants';

@Injectable({
	providedIn: 'root',
})
export class AgencyService {
	optionsList: any[] = [];

	constructor(private http: HttpClient) {}

	getAgenciesList(page: number = 1, filters: string = '', status: string): Observable<any> {
		console.log(filters);
		return this.http.get(`${apiPaths.agency.getAll}?page=${page}&${filters}&status=${status}&sort=_id:-1`).pipe(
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

	// fill options list of drop down
	fillDropDownOption(listArray: any): Promise<any> {
		this.optionsList = [];
		return new Promise(resolve => {
			listArray.map((item: any, index: number) => {
				this.optionsList.push({
					id: index,
					key: item._id,
					value: item.job_seeker || item.name,
				});
				resolve(this.optionsList);
			});
		});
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

	getAgencyStatistics(): Observable<AgencyStatistics> {
		return this.http.get(apiPaths.agency.statistics).pipe(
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
