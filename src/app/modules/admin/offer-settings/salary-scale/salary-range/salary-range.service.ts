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

	getSalaryRanges(): Observable<any> {
		return this.httpClient.get(`${apiPaths.admin.offerSettings.getSalaryRange}`);
	}
}
