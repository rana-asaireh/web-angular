import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { OrgStructure, OrgStructureDocs, OrgStructurePatch } from '@shared/models/org-structure';

@Injectable({
	providedIn: 'root',
})
export class OrgStructureService {
	constructor(private http: HttpClient) {}

	/**
	 * get org structure list
	 * @return Observable
	 */
	getAll(filter: {} = {}): Observable<OrgStructureDocs> {
		return this.http.get(apiPaths.admin.orgStructure.getAll, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get org structure item
	 * @return Observable
	 */
	getItem(id: string | null): Observable<any> {
		return this.http.get(apiPaths.admin.orgStructure.getItem.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * create new org structure
	 * @return Observable
	 */
	create(orgStructureFormData: any): Observable<any> {
		return this.http.post(apiPaths.admin.orgStructure.create, orgStructureFormData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update org structure
	 * @return Observable
	 */
	update(evaluationFormData: any, id: string | null): Observable<any> {
		return this.http.put(apiPaths.admin.orgStructure.update.replace('{id}', id as string), evaluationFormData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * update org structure
	 * @return Observable
	 */
	patch(subData: OrgStructurePatch, id: string): Observable<OrgStructure> {
		return this.http.patch(apiPaths.admin.orgStructure.update.replace('{id}', id as string), subData).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * delete org structure
	 * @return Observable
	 */
	delete(id: string): Observable<any> {
		return this.http.delete(apiPaths.admin.orgStructure.delete.replace('{id}', id as string)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getCurrentUserOrgStructures(limit = 1000): Observable<OrgStructure[]> {
		return this.http.get(apiPaths.admin.orgStructure.currentUser + `?limit=${limit}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
