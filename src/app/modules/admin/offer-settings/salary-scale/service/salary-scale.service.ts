import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '../../../../../shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { SalaryScaleLevel } from '../../../../../shared/models/salary-scale.model';

@Injectable({
	providedIn: 'root',
})
export class SalaryScaleService {
	constructor(private http: HttpClient) {}

	/**
	 * get salary scale levels
	 * @return Observable
	 */
	getSalaryScaleLevels(): Observable<SalaryScaleLevel[]> {
		return this.http.get(apiPaths.admin.offerSettings.salaryScaleLevels).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update salary scale levels
	 * @return Observable
	 */
	update(salaryScaleLevels: any): Observable<any> {
		return this.http.put(apiPaths.admin.offerSettings.updateScaleLevels, salaryScaleLevels).pipe(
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
		return this.http.get(apiPaths.admin.offerSettings.getScaleUnits).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * delete salary scale units
	 * @return Observable
	 */
	deleteSalaryScaleUnits(id: string): Observable<any> {
		return this.http.delete(`${apiPaths.admin.offerSettings.deleteScaleUnits}/${id}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create salary scale units
	 * @return Observable
	 */
	createSalaryScaleUnits(params: {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.offerSettings.createScaleUnits}`, params).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update salary scale unit
	 * @return Observable
	 */
	updateSalaryScaleUnits(id: string, params: {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.offerSettings.getScaleUnits}/${id}`, params).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
