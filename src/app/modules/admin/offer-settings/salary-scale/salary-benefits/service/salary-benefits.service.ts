import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class SalaryBenefitsService {
	constructor(private http: HttpClient) {}

	optionsList: any[] = [];

	/**
	 * get salary benefits
	 * @return Observable
	 */
	getSalaryBenefits(): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.salaryBenefitsList).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create salary benefits
	 * @return Observable
	 */
	createSalaryBenefits(salaryBenefitsData: any): Observable<any> {
		return this.http.post(apiPaths.admin.offerSettings.createSalaryBenefit, salaryBenefitsData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update salary benefits
	 * @return Observable
	 */
	updateSalaryBenefits(): Observable<any> {
		return this.http.put(apiPaths.admin.offerSettings.updateSalaryBenefit, {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * delete salary benefits
	 * @return Observable
	 */
	deleteSalaryBenefits(): Observable<any> {
		return this.http.delete(apiPaths.admin.offerSettings.deleteSalaryBenefit).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get salary scale units
	 * @return Observable
	 */
	getSalaryScaleUnits(): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.salaryScaleLevels).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	// fill options list of drop down
	// we need to return it as promise to wait the the drop schema before init values
	fillDropDownOptions(listArray: any): Promise<any> {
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
