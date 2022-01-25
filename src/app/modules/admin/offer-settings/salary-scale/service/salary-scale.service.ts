import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { SalaryRangeUnit, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryScaleUnit, SalaryScaleUnitsModel } from '@shared/models/salary-scale-units.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class SalaryScaleService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	/**
	 * get salary scale levels
	 * @return Observable
	 */
	getSalaryScaleLevels(): Observable<SalaryScaleLevel[]> {
		return this.http.get(apiPaths.admin.offerSettings.salaryScaleLevels).pipe(
			map((data: any) => {
				const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
				data.forEach((scaleLevel: SalaryScaleLevel) => {
					scaleLevel.units.forEach((unit: SalaryRangeUnit) => {
						unit.name = unit.translations?.[currentLanguage]?.name;
					});
				});
				return data;
			}),
		);
	}

	/**
	 * get salary scale unit
	 * @return Observable
	 */
	getSalaryScaleUnitsByLevel(
		levelId: string,
		page: number,
		filter: string = FilterStatusOptions.ACTIVE,
		name = '',
	): Observable<SalaryScaleUnitsModel> {
		return this.http
			.get(
				`${apiPaths.admin.offerSettings.salaryScaleUnitsByLevel.replace('{id}', levelId)}?page=${
					page || 1
				}&status=${filter}&name=${name}`,
			)
			.pipe(
				map((data: any) => {
					const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
					data.docs.forEach((unit: SalaryScaleUnit) => {
						unit.name = unit.translations?.[currentLanguage].name;
					});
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
	deleteSalaryScaleUnits(unit: SalaryScaleUnit): Observable<any> {
		return this.http
			.delete(`${apiPaths.admin.offerSettings.deleteScaleUnits}/${unit._id}?_restore=${unit.deleted}`)
			.pipe(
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
