import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '@shared/api-paths';
import { Unit } from '@shared/models/org-structure';
import { treeParser } from '@shared/utilities/tree-parser';
import { AdminsList } from '@shared/models/admin.model';

@Injectable({
	providedIn: 'root',
})
export class OrgStructureUnitsService {
	constructor(private http: HttpClient) {}

	get(id: string, filter: {}, topToBottom = false): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.units.replace('{id}', id)}`, { params: filter }).pipe(
			map((response: any) => {
				const list = response.docs;
				return treeParser(list, topToBottom);
			}),
		);
	}

	getDirectLevelUnits(id: string, filter: {}): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.orgStructure.directLevelUnits.replace('{id}', id)}`, { params: filter })
			.pipe(
				map((response: any) => {
					return response;
				}),
			);
	}

	getDirectUnitChildren(id: string, filter: {}): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.orgStructure.directUnitChildren.replace('{id}', id)}`, { params: filter })
			.pipe(
				map((response: any) => {
					return response;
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
	getAdmins(status: string, limit?: number, adminOrgStructures: string[] = []): Observable<AdminsList> {
		const params: any = {
			limit,
			status,
			org_structures: adminOrgStructures,
			with_empty_org: true,
		};
		return this.http.get(`${apiPaths.admin.orgStructure.admins}`, { params }).pipe(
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
