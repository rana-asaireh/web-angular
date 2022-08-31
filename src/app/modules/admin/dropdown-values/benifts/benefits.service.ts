import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { BenefitsList } from '@shared/models/benefits.model';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';

@Injectable({
	providedIn: 'root',
})
export class BenefitsService {
	constructor(private http: HttpClient) {}

	// not used in the system yet.
	getBenefitsList(params: any): Observable<BenefitsList> {
		return this.http.get<BenefitsList>(apiPaths.admin.dropdownValues.benefits.list, { params });
	}
	createBenefit(name: string, icon: string, type: string, order: number, translations: any): Observable<any> {
		return this.http.post(`${apiPaths.admin.dropdownValues.benefits.create.replace('{type}', type)}`, {
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: name,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER_ENABLED]: type === DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			order,
			icon,
			translations,
		});
	}
	updateBenefit(
		id: string,
		name: string,
		icon: string,
		type: string,
		order: number,
		translations: any,
	): Observable<any> {
		return this.http.put(
			`${apiPaths.admin.dropdownValues.benefits.update.replace('{id}', id).replace('{type}', type)}`,
			{
				name,
				type,
				order,
				icon: icon ? icon : undefined,
				translations,
			},
		);
	}

	deleteBenefit(id: string, type: string, restore?: boolean): Observable<any> {
		return this.http.delete(
			`${apiPaths.admin.dropdownValues.benefits.delete
				.replace('{id}', id)
				.replace('{type}', type)}&_restore=${restore}`,
		);
	}
}
