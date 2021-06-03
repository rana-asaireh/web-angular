import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Agency, AgencyStatistics } from '@shared/models/agency.model';

@Injectable({
	providedIn: 'root',
})
export class AgencyService {
	optionsList: any[] = [];

	constructor(private http: HttpClient) {}

	getAgenciesList(page: number = 1, filters: string = '', status: string = ''): Observable<any> {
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
}
