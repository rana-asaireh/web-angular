import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from 'src/app/shared/api-paths';

@Injectable({
	providedIn: 'root',
})
export class OrgStructureUnitsService {
	constructor(private http: HttpClient) {}
	get(): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.units}`).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}
	getLevelUnits(limit?: number): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.levelUnits}?limit=${limit}`).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}
	getHiringManager(limit?: number): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.hiringManagers}?limit=${limit}`).pipe(
			map((response: any) => {
				return response;
			}),
		);
	}
}
