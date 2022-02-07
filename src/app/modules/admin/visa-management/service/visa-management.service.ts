import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import {
	VisaManagementItem,
	VisaManagementItemGetModel,
	VisaManagementList,
} from '@shared/models/visa-management.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class VisaManagementService {
	constructor(private http: HttpClient) {}

	getAllVisas(params: any): Observable<VisaManagementList> {
		return this.http.get(apiPaths.admin.visaManagement.getAll, { params }).pipe(
			map((data: any) => {
				return data as VisaManagementList;
			}),
		);
	}

	exportToExcel(params: any): Observable<string> {
		return this.http.get(apiPaths.admin.visaManagement.exportToExcel, { params }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	getVisa(id: string, checklist = false): Observable<VisaManagementItemGetModel> {
		return this.http
			.get(`${apiPaths.admin.visaManagement.getItem.replace('{id}', id)}?checklist=${checklist}`)
			.pipe(
				map((data: any) => {
					return data as VisaManagementItemGetModel;
				}),
			);
	}

	createVisa(payload: VisaManagementItem): Observable<any> {
		return this.http.post(apiPaths.admin.visaManagement.create, payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	updateVisa(id: string, payload: VisaManagementItem): Observable<any> {
		return this.http.put(apiPaths.admin.visaManagement.update.replace('{id}', id), payload).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	deleteVisa(id: string, restore: boolean): Observable<any> {
		return this.http.delete(`${apiPaths.admin.visaManagement.delete.replace('{id}', id)}?_restore=${restore}`).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}
}
