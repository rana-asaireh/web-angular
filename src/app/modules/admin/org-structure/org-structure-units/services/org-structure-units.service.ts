import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { apiPaths } from '@shared/api-paths';
import { CanAssignRecruitersResponse, Unit } from '@shared/models/org-structure';
import { treeParser } from '@shared/utilities/tree-parser';
import { AdminsList } from '@shared/models/admin.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class OrgStructureUnitsService {
	constructor(private http: HttpClient, private currentUserService: CurrentUserService) {}

	get(id: string, filter: {}, topToBottom = false): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.units.replace('{id}', id)}`, { params: filter }).pipe(
			map((response: any) => {
				const list = response.docs;
				return treeParser(list, topToBottom);
			}),
		);
	}

	checkIfCanAssignRecruiter({ jobPostId }: { jobPostId: string }): Observable<CanAssignRecruitersResponse> {
		return this.http.get<CanAssignRecruitersResponse>(
			`${apiPaths.admin.jobPosting.canAssignRecruiters.replace('{id}', jobPostId)}`,
		);
	}

	getDirectLevelUnits(id: string, filter: {}): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.orgStructure.directLevelUnits.replace('{id}', id)}`, { params: filter })
			.pipe(
				map((response: any) => {
					const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
					response.docs.forEach((unit: Unit) => {
						unit.name = unit.translations?.[currentLanguage]?.name;
					});
					return response;
				}),
			);
	}

	getDirectUnitChildren(id: string, filter: {}): Observable<any> {
		return this.http
			.get(`${apiPaths.admin.orgStructure.directUnitChildren.replace('{id}', id)}`, { params: filter })
			.pipe(
				map((response: any) => {
					const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
					response.docs.forEach((unit: Unit) => {
						unit.name = unit.translations?.[currentLanguage]?.name;
					});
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
	getAdmins(params: { [param: string]: string | string[] }): Observable<AdminsList> {
		return this.http
			.get(`${apiPaths.admin.orgStructure.admins}`, {
				params,
			})
			.pipe(
				map((response: any) => {
					return response;
				}),
			);
	}

	getUnit(unitId: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.getUnit.replace('{unit_id}', unitId)}`);
	}

	getUnitByApprover(approverId: string): Observable<any> {
		return this.http.get(`${apiPaths.admin.orgStructure.getUnitByApprovers.replace('{approver_id}', approverId)}`);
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
