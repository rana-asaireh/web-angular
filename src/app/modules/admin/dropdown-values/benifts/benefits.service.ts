import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from 'src/app/shared/api-paths';
import { BenefitsList, FilterOptions } from 'src/app/shared/models/benefits.model';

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
	createBenefit(name: string, icon: string, type: string, order: number): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.benefits.create.replace('{type}', type)}`, {
			name,
			type,
			order,
			icon,
		});
	}
	updateBenefit(id: string, name: string, icon: string, type: string, order: number): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.benefits.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
				icon,
			},
		);
	}

	deleteBenefit(id: string, type: string): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.benefits.delete.replace('{id}', id).replace('{type}', type)}`,
		);
	}
}
