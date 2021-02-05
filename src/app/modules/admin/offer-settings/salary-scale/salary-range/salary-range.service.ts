import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { SalaryRang, SalaryScaleLevel } from 'src/app/shared/models/salary-scale.model';
import { removeSpaces } from 'src/app/shared/utilities/string';

@Injectable({
	providedIn: 'root',
})
export class SalaryRangeService {
	constructor(private httpClient: HttpClient) {}

	getLevelControlName(level: SalaryScaleLevel): string {
		return removeSpaces(level.name) + level.order;
	}

	createNew(salaryRang: SalaryRang): Observable<any> {
		return this.httpClient.post(`${apiPaths.admin.offerSettings.createSalaryRange}`, salaryRang);
	}

	delete(salaryRang: any): Observable<any> {
		return this.httpClient.delete(
			`${apiPaths.admin.offerSettings.deleteSalaryRange.replace('salary_range_id', salaryRang._id)}`,
		);
	}

	getSalaryRanges(): Observable<any> {
		/* 		return new Observable(subscriber => {
			subscriber.next([
				{
					units: ['unit 1', 'unit 1'],
					range: '800 - 1000',
					_id: 'id 1',
				},
				{
					units: ['unit 2', 'unit 1'],
					range: '200 - 1,200',
					_id: 'id 2',
				},
			]);
		}); */
		return this.httpClient.get(`${apiPaths.admin.offerSettings.getSalaryRange}`);
	}
}
