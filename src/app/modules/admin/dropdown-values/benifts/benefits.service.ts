import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { FilterOptions, BenefitsList } from 'src/app/shared/models/benefits.model';

@Injectable({
	providedIn: 'root',
})
export class BenefitsService {
	constructor(private http: HttpClient) {}

	getBenefitsList(options: FilterOptions, type: string): Observable<BenefitsList> {
		return this.http.get<BenefitsList>(
			`${apiPaths.admin.dropdownValues.benefits.list.replace('{type}', type)}&page=${options?.page || '1'}
			${options.name ? '&name=' + encodeURIComponent(options.name) : ''}
			${options.status ? '&status=' + encodeURIComponent(options.status) : ''}`,
		);
	}
	getSectorData(id: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.dropdownValues.benefits.find}/${id}`);
	}

	createSector(data: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.benefits.create}`, data);
	}

	deleteSector(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.dropdownValues.benefits.delete}/${id}`);
	}
}
