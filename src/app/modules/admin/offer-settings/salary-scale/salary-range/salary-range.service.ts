import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions } from 'src/app/shared/models/salary-scale';
import { SalaryRange, SalaryScaleLevel } from 'src/app/shared/models/salary-scale.model';
import { removeSpaces } from 'src/app/shared/utilities/string';

@Injectable({
	providedIn: 'root',
})
export class SalaryRangeService {
	constructor(private httpClient: HttpClient) {}

	getLevelControlName(level: SalaryScaleLevel): string {
		return removeSpaces(level.name) + level.order;
	}

	createNew(salaryRang: SalaryRange): Observable<any> {
		return this.httpClient.post(`${apiPaths.admin.offerSettings.createSalaryRange}`, salaryRang);
	}

	update(salaryRang: SalaryRange): Observable<any> {
		return this.httpClient.put(
			`${apiPaths.admin.offerSettings.updateSalaryRange.replace('{salary_range_id}', salaryRang._id || '')}`,
			salaryRang,
		);
	}

	delete(id?: string): Observable<any> {
		return this.httpClient.delete(
			`${apiPaths.admin.offerSettings.deleteSalaryRange.replace('{salary_range_id}', id || '')}`,
		);
	}

	getSalaryRanges(options: FilterOptions): Observable<any> {
		return this.httpClient.get(`${apiPaths.admin.offerSettings.getSalaryRange}?page=${options?.page || '1'}
		${options.name ? '&unit_name=' + encodeURIComponent(options.name) : ''}${
			options.rangeFrom ? '&range_from=' + encodeURIComponent(options.rangeFrom) : ''
		}
		${options.rangeTo ? '&range_to=' + encodeURIComponent(options.rangeTo) : ''}`);
	}
}
