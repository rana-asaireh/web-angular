import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { Stage } from '@shared/models/stage';

@Injectable({
	providedIn: 'root',
})
export class TalentAcquisitionService {
	constructor(private http: HttpClient) {}

	optionsList: any[] = [];
	// TODO: will be remove when backend ready
	stages: Stage[] = [
		{
			_id: '1',
			name: 'applications',
			count: 2,
		},
		{
			_id: '2',
			name: 'Reviewed',
			count: 1,
		},
		{
			_id: '3',
			name: 'shortlisted',
			count: 1,
		},
		{
			_id: '4',
			name: 'shared',
			count: 5,
		},
		{
			_id: '5',
			name: 'interview',
			count: 0,
		},
		{
			_id: '6',
			name: 'test',
			count: 0,
		},
		{
			_id: '7',
			name: 'selected',
			count: 0,
		},
		{
			_id: '8',
			name: 'under offer',
			count: 0,
		},
	];

	/**
	 * get stages list
	 * @return Observable
	 */
	getStagesList(filter: {} = {}): Observable<Stage[]> {
		return this.http.get(apiPaths.admin.orgStructure.getAll, { params: filter }).pipe(
			map(() => {
				return this.stages as Stage[];
			}),
		);
	}

	/**
	 * get applicants list
	 * @return Observable
	 */
	getApplicantsList(filter: {} = {}): Observable<Stage[]> {
		return this.http.get(apiPaths.admin.orgStructure.getAll, { params: filter }).pipe(
			map(() => {
				return this.stages as Stage[];
			}),
		);
	}

	// fill options list of drop down
	fillDropDownOption(listArray: any): Promise<any> {
		this.optionsList = [];
		return new Promise(resolve => {
			listArray.map((item: any) => {
				this.optionsList.push({
					id: item._id,
					name: item.job_seeker,
				});
				resolve(this.optionsList);
			});
		});
	}
}
