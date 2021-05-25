import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class AgencyService {
	optionsList: any[] = [];

	constructor(private http: HttpClient) {}

	getAgenciesList(): Observable<any> {
		return this.http.get(apiPaths.agency.getAll).pipe(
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

	updateAgency(body: any): Observable<any> {
		return this.http.put(`${apiPaths.agency.update.replace('{id}', '')}`, body).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteAgency(id: any): Observable<any> {
		return this.http.delete(`${apiPaths.agency.delete.replace('{id}', id)}`).pipe(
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
}
