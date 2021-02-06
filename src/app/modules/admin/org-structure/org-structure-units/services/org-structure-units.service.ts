import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from 'src/app/shared/api-paths';
import { Unit } from 'src/app/shared/models/org-structure';
import { treeParser } from 'src/app/shared/utilities/tree-parser';

@Injectable({
	providedIn: 'root',
})
export class OrgStructureUnitsService {
	constructor(private http: HttpClient) {}

	get(id: string, filter: {}, topToBottom = false): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.units.replace('{id}', id)}`, filter).pipe(
			map((response: any) => {
				const list = response.docs;
				return treeParser(list, topToBottom);
			}),
		);
	}

	getParentLevelUnits(levelId: string | null): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.orgStructure.parentLevelUnits.replace('{level_id}', levelId || '')}`)
			.pipe(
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

	getUnit(unitId: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.getUnit.replace('{unit_id}', unitId)}`);
	}
	createUnit(unit: Unit): Observable<any> {
		return this.http.post(`${apiPaths.admin.orgStructure.createUnits}`, unit);
	}

	updateUnit(unit: any): Observable<any> {
		return this.http.put(`${apiPaths.admin.orgStructure.updateUnit.replace('{unit_id}', unit._id)}`, unit);
	}

	deleteUnit(unit: any): Observable<any> {
		return this.http.delete(`${apiPaths.admin.orgStructure.deleteUnit.replace('{unit_id}', unit._id)}`);
	}
}
